/**
 * Atalaia — fila de edições
 *
 * Consulta as mudanças recentes pela API do próprio wiki (list=recentchanges, com
 * as pontuações da extensão ORES), a cada poucos segundos, como o RTRC. Cada edição
 * ganha uma pontuação, como no Huggle, e entra numa fila ordenada pela pontuação
 * (ou pelo horário). Edições seguidas do mesmo usuário na mesma página viram uma
 * só entrada, com o diff acumulado; uma edição de outra pessoa na mesma página
 * substitui a anterior (que deixou de ser a atual).
 *
 * Funções puras (testadas em tests/fila.test.js): atalaia.fila.parametros,
 * normalizar, pontuar, passa, juntar e o construtor Fila.
 * Rede: atalaia.fila.Consulta e atalaia.fila.usuarios.
 *
 * A pt.wikipedia bloqueia, pela política de segurança (CSP), a maior parte dos
 * domínios externos; por isso não usamos o EventStreams: a API do wiki é sempre
 * permitida e já traz o ORES e o estado de patrulha.
 */
( function ( atalaia ) {
'use strict';

/* ================================================================== *
 * Funções puras
 * ================================================================== */

/**
 * Parâmetros da consulta de uma fila.
 * Fontes: 'recentes' (list=recentchanges), 'novas' (só criação de páginas) e
 * 'vigiadas' (list=watchlist, as páginas vigiadas de quem usa).
 * @param {Object} def Definição da fila (atalaia.config.filas[ n ]): fonte, dominios,
 *   usuarios, naoPatrulhadas, excluirAutopatrulhadas, robos, proprias, novas
 * @param {Object} opts { patrol: boolean, eu: string, desde: timestamp|null, ores: boolean, limite: número }
 */
function parametros( def, opts ) {
	var vigiadas = def.fonte === 'vigiadas',
		x = vigiadas ? 'wl' : 'rc',
		show = [],
		p = {
			action: 'query',
			list: vigiadas ? 'watchlist' : 'recentchanges'
		},
		dominios = [].concat( def.dominios === undefined || def.dominios === null ? [] : def.dominios )
			.join( '|' ).split( '|' ).filter( function ( d ) {
				return String( d ).trim() !== '';
			} );

	p[ x + 'prop' ] = ( vigiadas ? 'ids|title|flags|user|timestamp|comment|parsedcomment|sizes|tags' :
		'title|ids|sizes|flags|user|timestamp|comment|parsedcomment|tags' ) +
		( opts.ores !== false ? '|oresscores' : '' ) + ( opts.patrol ? ( vigiadas ? '|patrol' : '|patrolled' ) : '' );
	p[ x + 'type' ] = def.fonte === 'novas' ? 'new' : def.novas === false ? 'edit' : 'edit|new';
	p[ x + 'limit' ] = Math.max( 1, Math.min( 500, Number( opts.limite || def.limite ) || 100 ) );
	p[ x + 'dir' ] = 'older';
	if ( dominios.length ) {
		p[ x + 'namespace' ] = dominios.join( '|' );
	}
	if ( !def.robos ) {
		show.push( '!bot' );
	}
	if ( def.naoPatrulhadas && opts.patrol ) {
		show.push( '!patrolled' );
	}
	if ( def.excluirAutopatrulhadas && opts.patrol ) {
		show.push( '!autopatrolled' );
	}
	if ( def.usuarios === 'anonimos' ) {
		show.push( 'anon' );
	} else if ( def.usuarios === 'registrados' ) {
		show.push( '!anon' );
	}
	if ( show.length ) {
		p[ x + 'show' ] = show.join( '|' );
	}
	if ( !def.proprias && opts.eu ) {
		p[ x + 'excludeuser' ] = opts.eu;
	}
	if ( opts.desde ) {
		p[ x + 'end' ] = opts.desde;
	}
	return p;
}

/** Probabilidade "true" de um modelo do ORES, ou null */
function prob( scores, modelo ) {
	var s = scores && scores[ modelo ];

	return s && typeof s[ 'true' ] === 'number' ? s[ 'true' ] : null;
}

/** Entrada de list=recentchanges → item da fila */
function normalizar( rc ) {
	var usuario = rc.user || '',
		temp = atalaia.ehTemporario( usuario ),
		patrulhada = null;

	if ( rc.patrolled === true || rc.autopatrolled === true ) {
		patrulhada = true;
	} else if ( rc.unpatrolled === true ) {
		patrulhada = false;
	}

	return {
		rcid: rc.rcid,
		revid: rc.revid,
		oldRevid: rc.type === 'new' ? 0 : ( rc.old_revid || 0 ),
		pagina: rc.title,
		ns: rc.ns,
		usuario: usuario,
		oculto: !!rc.userhidden,
		anonimo: !!rc.anon && !temp,
		temporario: temp,
		novo: rc.type === 'new',
		menor: !!rc.minor,
		robo: !!rc.bot,
		tamanho: rc.newlen || 0,
		delta: ( rc.newlen || 0 ) - ( rc.oldlen || 0 ),
		resumo: rc.comment || '',
		resumoHtml: rc.parsedcomment || '',
		horario: rc.timestamp,
		etiquetas: rc.tags || [],
		patrulhada: patrulhada,
		ores: { dano: prob( rc.oresscores, 'damaging' ), boaFe: prob( rc.oresscores, 'goodfaith' ) },
		contagem: 1,
		revids: [ rc.revid ],
		rcids: rc.rcid ? [ rc.rcid ] : []
	};
}

function pct( p ) {
	return Math.round( p * 100 );
}

/**
 * Pontuação de uma edição (maior = mais suspeita), com o detalhe de cada parcela.
 * @param {Object} item
 * @param {Object|null} info { editcount, registration, groups } da conta, se conhecida
 * @param {Object} pesos atalaia.config.pontuacao
 * @param {number} [nivel] Maior nível de aviso já recebido (0 = nenhum)
 * @param {number} [novato] Limite de edições de uma conta novata
 * @param {Object} [perfil] Histórico do usuário (atalaia.perfis): { bloqueios, bloqueado, revertidas, filtros }
 * @return {Object} { pontos, motivos: [ texto ], detalhes: [ { texto, pontos } ] }
 */
function pontuar( item, info, pesos, nivel, novato, perfil, agora ) {
	var p = 0,
		motivos = [],
		detalhes = [],
		etq = pesos.etiquetas || {};

	/* Conta de confiança: só o grupo que mais desconta */
	function grupoDeConfianca( dados, tabela ) {
		var melhor = null;

		( ( dados && dados.groups ) || [] ).forEach( function ( g ) {
			if ( tabela && typeof tabela[ g ] === 'number' && ( !melhor || tabela[ g ] < tabela[ melhor ] ) ) {
				melhor = g;
			}
		} );
		if ( melhor && tabela[ melhor ] < 0 ) {
			soma( tabela[ melhor ], atalaia.msg( 'fila-motivo-grupo', atalaia.messages[ 'grupo-' + melhor ] ? atalaia.msg( 'grupo-' + melhor ) : melhor ), false );
		}
	}

	function soma( valor, texto, motivo ) {
		valor = Math.round( valor );
		if ( !valor ) {
			return;
		}
		p += valor;
		detalhes.push( { texto: texto, pontos: valor } );
		if ( motivo ) {
			motivos.push( texto );
		}
	}

	if ( item.ores.dano !== null ) {
		soma( item.ores.dano * pesos.dano, atalaia.msg( 'fila-motivo-dano', pct( item.ores.dano ) ), item.ores.dano >= 0.5 );
	}
	if ( item.ores.boaFe !== null ) {
		soma( ( 1 - item.ores.boaFe ) * pesos.maFe, atalaia.msg( 'fila-motivo-ma-fe', pct( 1 - item.ores.boaFe ) ), item.ores.boaFe < 0.5 );
	}
	if ( item.anonimo ) {
		soma( pesos.anonimo, atalaia.msg( 'fila-motivo-ip' ), true );
	} else if ( item.temporario ) {
		soma( pesos.temporario, atalaia.msg( 'fila-motivo-temporario' ), true );
	} else if ( info && typeof info.editcount === 'number' && info.editcount <= ( novato === undefined ? 50 : novato ) ) {
		soma( pesos.novato, atalaia.msg( 'fila-motivo-novato', info.editcount ), true );
	}
	grupoDeConfianca( info, pesos.grupos );
	if ( nivel > 0 ) {
		soma( nivel * pesos.aviso, atalaia.msg( 'fila-motivo-avisado', nivel ), true );
	}
	if ( perfil ) {
		if ( perfil.bloqueado ) {
			soma( pesos.bloqueado || 0, atalaia.msg( 'fila-motivo-bloqueado' ), true );
		}
		pontosBloqueios( perfil.datasBloqueios || [], pesos.bloqueiosAnteriores || [], agora || Date.now() ).forEach( function ( b ) {
			soma( b.pontos, b.dias ? atalaia.msg( 'fila-motivo-bloqueio-anterior', b.dias ) : atalaia.msg( 'fila-motivo-bloqueio-anterior-hoje' ), true );
		} );
		if ( perfil.revertidas >= 0.2 ) {
			soma( perfil.revertidas * ( pesos.revertidas || 0 ), atalaia.msg( 'fila-motivo-revertidas', pct( perfil.revertidas ) ), true );
		}
		if ( perfil.travada || ( perfil.bloqueiosGlobais && perfil.bloqueiosGlobais.length ) ) {
			soma( pesos.global || 0, atalaia.msg( perfil.travada ? 'fila-motivo-travada' : 'fila-motivo-bloqueio-global' ), true );
		}
		if ( perfil.outrasWikis && perfil.outrasWikis.length ) {
			soma( Math.min( perfil.outrasWikis.length, 3 ) * ( pesos.outraWiki || 0 ),
				atalaia.msg( 'fila-motivo-outras-wikis', perfil.outrasWikis.length ), true );
		}
		if ( perfil.filtros ) {
			soma( Math.min( perfil.filtros, 5 ) * ( pesos.filtro || 0 ), atalaia.msg( 'fila-motivo-filtros', perfil.filtros ), true );
		}
	}
	if ( item.delta <= -500 ) {
		soma( pesos.remocao, atalaia.msg( 'fila-motivo-remocao', -item.delta ), true );
	}
	if ( item.novo ) {
		soma( pesos.nova, atalaia.msg( 'fila-motivo-nova' ), false );
	}
	item.etiquetas.forEach( function ( t ) {
		if ( typeof etq[ t ] === 'number' ) {
			soma( etq[ t ], atalaia.msg( 'fila-motivo-etiqueta', t ), etq[ t ] >= 10 );
		}
	} );

	return { pontos: Math.max( 0, Math.round( p ) ), motivos: motivos, detalhes: detalhes };
}

/**
 * Pontos de cada bloqueio anterior pela idade: a primeira faixa (em ordem crescente de
 * dias) em que ele cabe. Só os 3 que valem mais; os que não somam nada ficam fora.
 * @param {number[]} datas ms
 * @param {Object[]} faixas [ { dias, pontos } ]
 * @param {number} agora ms
 * @return {Object[]} [ { dias, pontos } ], do que vale mais para o que vale menos
 */
function pontosBloqueios( datas, faixas, agora ) {
	var ordem = faixas.slice().sort( function ( a, b ) {
		return a.dias - b.dias;
	} );

	return datas.map( function ( t ) {
		var dias = Math.max( 0, Math.floor( ( agora - t ) / 864e5 ) ),
			f = ordem.filter( function ( x ) {
				return ( agora - t ) < x.dias * 864e5;
			} )[ 0 ];

		return { dias: dias, pontos: f ? f.pontos : 0 };
	} ).filter( function ( b ) {
		return b.pontos > 0;
	} ).sort( function ( a, b ) {
		return b.pontos - a.pontos || a.dias - b.dias;
	} ).slice( 0, 3 );
}

/** Lista de textos (vírgulas, quebras de linha ou |) normalizada, em minúsculas */
function lista( v ) {
	return ( Array.isArray( v ) ? v : String( v || '' ).split( /[\n,|]/ ) ).map( function ( x ) {
		return String( x ).trim().toLowerCase();
	} ).filter( Boolean );
}

function regex( texto ) {
	if ( !texto ) {
		return null;
	}
	try {
		return new RegExp( texto, 'i' );
	} catch ( e ) {
		return null;
	}
}

/**
 * A edição entra na fila? (filtros que a API não faz sozinha)
 * @param {Object} item
 * @param {Object|null} info Dados da conta (null para IPs e contas temporárias)
 * @param {Object} def Definição da fila. Além dos filtros da consulta: novato (limite de
 *   edições de "novatos"), gruposIncluir / gruposExcluir, edicoesMin / edicoesMax,
 *   idadeMax (dias), oresMin (%), deltaMin / deltaMax (bytes), etiquetasIncluir /
 *   etiquetasExcluir, tituloIncluir / tituloExcluir (expressões regulares)
 * @param {Object} opts { eu, listaBranca: [], agora }
 */
function passa( item, info, def, opts ) {
	var grupos = info ? ( info.groups || [] ).map( function ( g ) {
			return g.toLowerCase();
		} ) : [ '*' ],
		edicoes = info && typeof info.editcount === 'number' ? info.editcount : 0,
		incluir = lista( def.gruposIncluir ),
		excluir = lista( def.gruposExcluir ),
		etqIn = lista( def.etiquetasIncluir ),
		etqOut = lista( def.etiquetasExcluir ),
		etiquetas = item.etiquetas.map( function ( t ) {
			return t.toLowerCase();
		} ),
		reIn = regex( def.tituloIncluir ),
		reOut = regex( def.tituloExcluir ),
		temInfo = !!info && typeof info.editcount === 'number',
		idade;

	if ( !item.revid || item.oculto ) {
		return false;
	}
	if ( !def.proprias && item.usuario === opts.eu ) {
		return false;
	}
	if ( !def.robos && item.robo ) {
		return false;
	}
	if ( ( opts.listaBranca || [] ).indexOf( item.usuario ) !== -1 ) {
		return false;
	}
	if ( def.usuarios === 'novatos' && !item.anonimo && !item.temporario &&
		!( temInfo && info.editcount <= ( def.novato === undefined ? 50 : def.novato ) ) ) {
		return false;
	}
	if ( def.usuarios === 'temporarios' && !item.temporario ) {
		return false;
	}
	// Grupos (IPs e contas temporárias contam como "*")
	if ( incluir.length && !incluir.some( function ( g ) {
		return grupos.indexOf( g ) !== -1;
	} ) ) {
		return false;
	}
	if ( excluir.length && excluir.some( function ( g ) {
		return grupos.indexOf( g ) !== -1;
	} ) ) {
		return false;
	}
	if ( typeof def.edicoesMin === 'number' && edicoes < def.edicoesMin ) {
		return false;
	}
	if ( typeof def.edicoesMax === 'number' && def.edicoesMax >= 0 && edicoes > def.edicoesMax && ( temInfo || !item.anonimo ) ) {
		return false;
	}
	if ( typeof def.idadeMax === 'number' && def.idadeMax > 0 && info && info.registration ) {
		idade = ( ( opts.agora || Date.now() ) - Date.parse( info.registration ) ) / 864e5;
		if ( idade > def.idadeMax ) {
			return false;
		}
	}
	if ( typeof def.oresMin === 'number' && def.oresMin > 0 && ( item.ores.dano === null || item.ores.dano * 100 < def.oresMin ) ) {
		return false;
	}
	if ( typeof def.deltaMin === 'number' && item.delta < def.deltaMin ) {
		return false;
	}
	if ( typeof def.deltaMax === 'number' && item.delta > def.deltaMax ) {
		return false;
	}
	if ( etqIn.length && !etqIn.some( function ( t ) {
		return etiquetas.indexOf( t ) !== -1;
	} ) ) {
		return false;
	}
	if ( etqOut.length && etqOut.some( function ( t ) {
		return etiquetas.indexOf( t ) !== -1;
	} ) ) {
		return false;
	}
	if ( reIn && !reIn.test( item.pagina ) ) {
		return false;
	}
	if ( reOut && reOut.test( item.pagina ) ) {
		return false;
	}
	return true;
}

/**
 * Confere a edição contra o histórico atual da página, logo antes de mostrá-la.
 * @param {Object} item
 * @param {Array} revs Revisões da página, da mais nova para a mais antiga ({ revid, user, size })
 * @return {Object} { estado: 'atual' | 'superada' | 'apagada', por, item }
 *   'atual': o item volta compactado, cobrindo todas as edições seguidas do usuário
 *   (da primeira, que pode ser anterior à fila, até a mais nova), como na reversão;
 *   'superada': alguém editou depois (por = quem); 'apagada': a página não existe mais.
 */
function conferir( item, revs ) {
	var n = 0,
		base, novo;

	if ( !revs || !revs.length ) {
		return { estado: 'apagada', item: item };
	}
	if ( revs[ 0 ].user !== item.usuario || revs[ 0 ].revid < item.revid ) {
		return { estado: 'superada', por: revs[ 0 ].user || '?', item: item };
	}
	while ( n < revs.length && revs[ n ].user === item.usuario ) {
		n++;
	}
	base = revs[ n ] || null;
	novo = $.extend( {}, item, {
		revid: revs[ 0 ].revid,
		oldRevid: base ? base.revid : ( n >= revs.length && revs.length < 50 ? 0 : item.oldRevid ),
		novo: !base && revs.length < 50 ? true : item.novo,
		contagem: Math.max( n, item.contagem || 1 ),
		revids: revs.slice( 0, n ).map( function ( r ) {
			return r.revid;
		} ).reverse()
	} );
	if ( typeof revs[ 0 ].size === 'number' && base && typeof base.size === 'number' ) {
		novo.delta = revs[ 0 ].size - base.size;
	} else if ( typeof revs[ 0 ].size === 'number' && novo.novo ) {
		novo.delta = revs[ 0 ].size;
	}
	novo.edicoes = revs.slice( 0, n );
	return { estado: 'atual', item: novo };
}

/** Junta duas edições seguidas do mesmo usuário na mesma página (b é a mais nova) */
function juntar( a, b ) {
	var etiquetas = a.etiquetas.slice();

	b.etiquetas.forEach( function ( t ) {
		if ( etiquetas.indexOf( t ) === -1 ) {
			etiquetas.push( t );
		}
	} );
	return $.extend( {}, b, {
		oldRevid: a.oldRevid,
		novo: a.novo || b.novo,
		delta: a.delta + b.delta,
		contagem: a.contagem + b.contagem,
		revids: a.revids.concat( b.revids ),
		rcids: a.rcids.concat( b.rcids ),
		etiquetas: etiquetas,
		ores: {
			dano: Math.max( a.ores.dano === null ? -1 : a.ores.dano, b.ores.dano === null ? -1 : b.ores.dano ),
			boaFe: Math.min( a.ores.boaFe === null ? 2 : a.ores.boaFe, b.ores.boaFe === null ? 2 : b.ores.boaFe )
		},
		pontos: Math.max( a.pontos || 0, b.pontos || 0 ),
		// Filtros de edições (Atalaia-filtros.js): valem os das duas
		filtros: unirFiltros( a.filtros, b.filtros ),
		cor: b.cor || a.cor || '',
		fixado: !!( a.fixado || b.fixado ),
		motivos: ( b.motivos || [] ).concat( ( a.motivos || [] ).filter( function ( m ) {
			return ( b.motivos || [] ).indexOf( m ) === -1;
		} ) )
	} );
}

function unirFiltros( a, b ) {
	var r = ( a || [] ).slice();

	( b || [] ).forEach( function ( f ) {
		if ( !r.some( function ( x ) {
			return x.chave === f.chave;
		} ) ) {
			r.push( f );
		}
	} );
	return r;
}

function corrigirOres( item ) {
	if ( item.ores.dano === -1 ) {
		item.ores.dano = null;
	}
	if ( item.ores.boaFe === 2 ) {
		item.ores.boaFe = null;
	}
	return item;
}

/**
 * Fila de edições.
 * @param {Object} opts { ordem: 'pontuacao' | 'tempo', maximo, minimo }
 */
function Fila( opts ) {
	this.opts = $.extend( { ordem: 'pontuacao', maximo: 300, minimo: 0 }, opts );
	this.itens = [];
	// Versões já vistas; várias filas podem dividir o mesmo objeto (opts.vistos)
	this.vistos = this.opts.vistos || {};
}

Fila.prototype.posicao = function ( pagina ) {
	var i;

	for ( i = 0; i < this.itens.length; i++ ) {
		if ( this.itens[ i ].pagina === pagina ) {
			return i;
		}
	}
	return -1;
};

/**
 * Acrescenta edições (em qualquer ordem; são tratadas da mais antiga para a mais nova).
 * Cada item já deve ter .pontos (atalaia.fila.pontuar).
 * @return {Object} { novos: n, removidos: [ páginas que saíram porque outra pessoa editou ] }
 */
Fila.prototype.adicionar = function ( itens ) {
	var self = this,
		res = { novos: 0, removidos: [] };

	itens.slice().sort( function ( a, b ) {
		return a.revid - b.revid;
	} ).forEach( function ( n ) {
		var i = self.posicao( n.pagina ),
			ex = i === -1 ? null : self.itens[ i ];

		if ( self.vistos[ n.revid ] ) {
			return;
		}
		if ( ex && n.revid <= ex.revid ) {
			return;
		}
		if ( ex && ex.usuario === n.usuario ) {
			self.itens[ i ] = corrigirOres( juntar( ex, n ) );
			return;
		}
		if ( ex ) {
			self.itens.splice( i, 1 );
			res.removidos.push( ex.pagina );
		}
		// Uma edição marcada por um filtro de edições entra mesmo abaixo da pontuação mínima
		if ( ( n.pontos || 0 ) >= self.opts.minimo || ( n.filtros && n.filtros.length ) ) {
			self.itens.push( n );
			res.novos++;
		}
	} );
	this.ordenar();
	if ( this.itens.length > this.opts.maximo ) {
		this.itens.length = this.opts.maximo;
	}
	return res;
};

/** Ordena pela pontuação ou pelo horário; as fixadas por um filtro de edições ficam no topo */
Fila.prototype.ordenar = function () {
	var porTempo = this.opts.ordem === 'tempo';

	this.itens.sort( function ( a, b ) {
		var t = String( b.horario ).localeCompare( String( a.horario ) ) || b.revid - a.revid;

		return ( b.fixado ? 1 : 0 ) - ( a.fixado ? 1 : 0 ) ||
			( porTempo ? t : ( b.pontos || 0 ) - ( a.pontos || 0 ) || t );
	} );
};

/** Tira da fila e marca as versões como vistas (não voltam) */
Fila.prototype.tirar = function ( item ) {
	var self = this,
		i = this.posicao( item.pagina );

	( item.revids || [ item.revid ] ).forEach( function ( r ) {
		self.vistos[ r ] = true;
	} );
	if ( i !== -1 && this.itens[ i ].revid <= item.revid ) {
		this.itens.splice( i, 1 );
	}
};

Fila.prototype.removerUsuario = function ( usuario ) {
	var antes = this.itens.length;

	this.itens = this.itens.filter( function ( it ) {
		return it.usuario !== usuario;
	} );
	return antes - this.itens.length;
};

Fila.prototype.primeiro = function () {
	return this.itens[ 0 ] || null;
};

Fila.prototype.tamanho = function () {
	return this.itens.length;
};

/* ================================================================== *
 * Rede
 * ================================================================== */

var cacheUsuarios = {};

/**
 * Diff de uma edição (em cache): { corpo: HTML de action=compare, unificado } ou,
 * numa página nova, { novo: texto da primeira versão }. A tela e os filtros de
 * edições (Atalaia-filtros.js) usam a mesma busca.
 * @param {Object} item { oldRevid, revid }
 * @param {boolean} unificado difftype=inline (senão, table)
 */
function diff( item, unificado ) {
	var chave = 'diff:' + ( unificado ? 'u:' : '' ) + item.oldRevid + '-' + item.revid;

	return atalaia.memo( chave, function () {
		if ( !item.oldRevid ) {
			return atalaia.api.get( {
				action: 'query',
				revids: item.revid,
				prop: 'revisions',
				rvprop: 'content',
				rvslots: 'main'
			} ).then( function ( d ) {
				var p = ( ( d.query && d.query.pages ) || [] )[ 0 ] || {},
					r = ( p.revisions || [] )[ 0 ];

				return { novo: r ? r.slots.main.content : '' };
			} );
		}
		return atalaia.api.get( {
			action: 'compare',
			fromrev: item.oldRevid,
			torev: item.revid,
			prop: 'diff',
			difftype: unificado ? 'inline' : 'table'
		} ).then( function ( d ) {
			return { corpo: ( d.compare && d.compare.body ) || '', unificado: !!unificado };
		} );
	} );
}

/**
 * Dados das contas registradas (edições, registro, grupos), em lotes de 50, com cache.
 * @param {string[]} nomes
 * @return {jQuery.Promise} resolve com { nome: info }
 */
function usuarios( nomes ) {
	var faltam = nomes.filter( function ( n, i ) {
			return n && nomes.indexOf( n ) === i && !cacheUsuarios[ n ] && !atalaia.ehIP( n );
		} ),
		lotes = [],
		i;

	for ( i = 0; i < faltam.length; i += 50 ) {
		lotes.push( faltam.slice( i, i + 50 ) );
	}
	return $.when.apply( $, lotes.map( function ( lote ) {
		return atalaia.api.get( {
			action: 'query',
			list: 'users',
			ususers: lote.join( '|' ),
			usprop: 'editcount|registration|groups'
		} ).then( function ( d ) {
			( ( d.query && d.query.users ) || [] ).forEach( function ( u ) {
				cacheUsuarios[ u.name ] = {
					editcount: typeof u.editcount === 'number' ? u.editcount : null,
					registration: u.registration || null,
					groups: u.groups || []
				};
			} );
		}, function () {
			return $.Deferred().resolve().promise(); // sem os dados, a fila continua
		} );
	} ) ).then( function () {
		var res = {};

		nomes.forEach( function ( n ) {
			res[ n ] = cacheUsuarios[ n ] || null;
		} );
		return res;
	} );
}

/**
 * Consulta periódica às mudanças recentes (ou às páginas vigiadas) de uma fila.
 * @param {Function} aoChegar function ( itens normalizados, com .info )
 * @param {Object} [opts] { def: definição da fila (padrão: atalaia.config.fila),
 *   fator: function () → multiplicador do intervalo (filas em segundo plano consultam
 *   mais devagar), erro: function ( mensagem ), ok: function () }
 */
function Consulta( aoChegar, opts ) {
	this.aoChegar = aoChegar;
	this.opts = opts || {};
	this.desde = null;
	this.rcids = {};
	this.pausada = false;
	this.parada = true;
	this.falhas = 0;
	this.ores = true;
	this.timer = null;
}

Consulta.prototype.iniciar = function () {
	if ( !this.parada ) {
		return;
	}
	this.parada = false;
	this.ciclo();
};

Consulta.prototype.parar = function () {
	this.parada = true;
	clearTimeout( this.timer );
};

/** Consulta já (ex.: ao trocar de aba), em vez de esperar o intervalo */
Consulta.prototype.agora = function () {
	clearTimeout( this.timer );
	if ( !this.parada && !this.pausada ) {
		this.ciclo();
	}
};

Consulta.prototype.pausar = function ( valor ) {
	this.pausada = valor === undefined ? !this.pausada : !!valor;
	if ( !this.pausada && !this.parada ) {
		clearTimeout( this.timer );
		this.ciclo();
	}
	return this.pausada;
};

Consulta.prototype.agendar = function () {
	var self = this,
		espera = Math.max( 3, Number( atalaia.config.fila.intervalo ) || 15 ) * 1000 *
			( this.falhas ? Math.min( Math.pow( 2, this.falhas ), 8 ) : 1 ) *
			( this.opts.fator ? this.opts.fator() : 1 );

	clearTimeout( this.timer );
	if ( !this.parada ) {
		this.timer = setTimeout( function () {
			self.ciclo();
		}, espera );
	}
};

Consulta.prototype.ciclo = function () {
	var self = this;

	if ( this.parada || this.pausada || this.ocupada ) {
		return;
	}
	this.ocupada = true;
	this.buscar().then( function ( itens ) {
		self.falhas = 0;
		self.ultima = Date.now();
		if ( self.opts.ok ) {
			self.opts.ok();
		}
		if ( itens.length && !self.parada ) {
			self.aoChegar( itens );
		}
	}, function ( msg ) {
		self.falhas++;
		if ( self.opts.erro ) {
			self.opts.erro( msg );
		}
	} ).always( function () {
		self.ocupada = false;
		self.agendar();
	} );
};

/** Uma consulta: as edições novas desde a última, normalizadas e com os dados das contas */
Consulta.prototype.buscar = function () {
	var self = this,
		params = parametros( this.opts.def || atalaia.config.fila, {
			patrol: atalaia.can( 'patrol' ),
			eu: mw.config.get( 'wgUserName' ),
			desde: this.desde,
			ores: this.ores,
			limite: atalaia.config.fila.limite
		} );

	return atalaia.api.get( params ).then( function ( d ) {
		var lista = ( d.query && ( d.query.recentchanges || d.query.watchlist ) ) || [],
			itens = [];

		lista.forEach( function ( rc ) {
			var chave = rc.rcid || ( 'r' + rc.revid );

			if ( !self.rcids[ chave ] ) {
				self.rcids[ chave ] = true;
				itens.push( normalizar( rc ) );
			}
			if ( !self.desde || rc.timestamp > self.desde ) {
				self.desde = rc.timestamp;
			}
		} );
		return usuarios( itens.filter( function ( it ) {
			return !it.anonimo && !it.temporario;
		} ).map( function ( it ) {
			return it.usuario;
		} ) ).then( function ( infos ) {
			itens.forEach( function ( it ) {
				it.info = infos[ it.usuario ] || null;
			} );
			return itens;
		} );
	}, function ( codigo, dados ) {
		// Wiki sem a extensão ORES: tenta de novo sem as pontuações
		if ( self.ores && /oresscores/.test( JSON.stringify( dados || {} ) ) ) {
			self.ores = false;
			return self.buscar();
		}
		return $.Deferred().reject( atalaia.erro( codigo, dados ) ).promise();
	} );
};

atalaia.fila = {
	parametros: parametros,
	normalizar: normalizar,
	pontosBloqueios: pontosBloqueios,
	pontuar: pontuar,
	passa: passa,
	conferir: conferir,
	juntar: function ( a, b ) {
		return corrigirOres( juntar( a, b ) );
	},
	Fila: Fila,
	Consulta: Consulta,
	diff: diff,
	usuarios: usuarios,
	cacheUsuarios: cacheUsuarios
};

}( window.atalaia ) );
