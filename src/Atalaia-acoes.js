/**
 * Atalaia — ações
 *
 * Operações sobre a edição em análise e o registro das ações da barra:
 * - reverter (rollback para vandalismo, com o direito; senão desfaz até a última
 *   versão de outra pessoa), reverter de boa-fé (pede o motivo) e "Reverter e avisar"
 *   com um aviso escolhido da lista de WP:AU (menu, teclas 1–9);
 * - avisar, com o nível sugerido pelos avisos anteriores e as boas-vindas no
 *   primeiro aviso. As marcas ocultas e os resumos são os mesmos do Ronda; com o
 *   Ronda instalado, o Avisar dele pode ser usado no lugar;
 * - sugestão de bloqueio para quem já recebeu o último aviso; bloquear (diálogo
 *   próprio, com os limites de reversor, ou o Bloquear do Ronda) e notificar vandalismo;
 * - boa edição (patrulha positiva), patrulhar, agradecer, boas-vindas, ignorar e navegar;
 * - perfil do usuário (bloqueios, revertidas, filtro de abusos) para o bloco Usuário
 *   e a pontuação; tudo o que é gravado avisa o hook atalaia.feito (bloco Sessão).
 *
 * Funções puras (tests/acoes.test.js, tests/recursos.test.js): atalaia.reversao.plano / resumo,
 * atalaia.avisos.anterior / maior / sugerir / montar / resumo / confirmacoes,
 * atalaia.pedido.montar, atalaia.perfil.calcular / avisos.
 */
( function ( atalaia ) {
'use strict';

var DIA = 864e5,
	NIVEL_PALAVRA = { 2: 'Segundo ', 3: 'Terceiro ' },
	ASSINATURA = '~~' + '~~';

function cfgAvisos() {
	return atalaia.config.avisos;
}

/* ================================================================== *
 * Funções puras
 * ================================================================== */

/**
 * Plano da reversão a partir das revisões (da mais nova para a mais antiga),
 * como a reversão rápida do Ronda: a última edição tem de ser do usuário, e volta-se
 * à última versão de outra pessoa.
 * @return {Object} { ok, motivo, contagem, boa, ultima }
 */
function plano( revs, usuario ) {
	var i = 0;

	if ( !revs.length ) {
		return { ok: false, motivo: atalaia.msg( 'acoes-sem-revisoes' ) };
	}
	if ( revs[ 0 ].user !== usuario ) {
		return { ok: false, motivo: atalaia.msg( 'acoes-outra-pessoa-editou', revs[ 0 ].user || atalaia.msg( 'acoes-nome-oculto' ), usuario ) };
	}
	while ( i < revs.length && revs[ i ].user === usuario ) {
		i++;
	}
	if ( i >= revs.length ) {
		return { ok: false, motivo: revs.length >= 50 ?
			atalaia.msg( 'acoes-muitas-edicoes', usuario ) :
			atalaia.msg( 'acoes-todas-do-usuario', usuario ) };
	}
	return { ok: true, contagem: i, boa: revs[ i ], ultima: revs[ 0 ] };
}

function resumoReversao( tpl, restaurado, usuario, revid, motivo ) {
	return tpl.replace( /\$1/g, atalaia.literal( restaurado ) )
		.replace( /\$2/g, atalaia.literal( usuario ) )
		.replace( /\$3/g, atalaia.literal( revid ) )
		.replace( /\$4/g, atalaia.literal( motivo ) )
		.replace( /:\s*$/, '' );
}

function normal( s ) {
	return String( s || '' ).replace( /\s+/g, ' ' ).trim().toLowerCase();
}

function escapar( s ) {
	return s.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' );
}

function hoje( agora ) {
	return new Date( agora || Date.now() ).toISOString().slice( 0, 10 );
}

function codigo( aviso, nivel ) {
	return aviso.levels ? aviso.levels[ nivel ] : aviso.code;
}

function preencher( cod, valores ) {
	return cod.replace( /\$([a-z]+)/g, function ( tudo, k ) {
		return Object.prototype.hasOwnProperty.call( valores, k ) ? String( valores[ k ] ) : tudo;
	} ).replace( /(?:\|\s*(?:\w+\s*=\s*)?)+$/, '' );
}

/** Resumo do aviso: nível 1 = summary; 2 e 3 = "Segundo/Terceiro aviso…" (como no Ronda e no DiffTools) */
function resumoAviso( aviso, nivel ) {
	return aviso.levels && NIVEL_PALAVRA[ nivel ] ?
		NIVEL_PALAVRA[ nivel ] + aviso.summary.charAt( 0 ).toLowerCase() + aviso.summary.slice( 1 ) :
		aviso.summary;
}

/** A mesma marca oculta do Ronda: <!-- ronda-aviso:<id>:<nível>:<data> --> */
function marca( aviso, nivel, data ) {
	return '<!-- ronda-aviso:' + aviso.id + ( aviso.levels ? ':' + nivel : '' ) + ':' + data + ' -->';
}

/**
 * Wikitexto de um aviso.
 * @param {Object} aviso Item de atalaia.catalogo.avisos
 * @param {number|null} nivel
 * @param {Object} valores { pagina }
 * @param {Object} [opts] { marca: boolean, data: 'AAAA-MM-DD' }
 */
function montar( aviso, nivel, valores, opts ) {
	var v = $.extend( { nivel: nivel || '' }, valores ),
		texto = '{{subst:' + preencher( codigo( aviso, nivel ), v ) + '}}';

	if ( aviso.sign !== false ) {
		texto += ' ' + ASSINATURA;
	}
	if ( opts && opts.marca ) {
		texto += ' ' + marca( aviso, nivel, opts.data || hoje() );
	}
	return texto;
}

/**
 * Maior aviso desta série dentro da janela: pelas marcas ocultas (do Ronda ou do
 * Atalaia) e pelos resumos de edição da discussão ("Segundo aviso sobre…").
 * @return {Object|null} { nivel, horario, fonte: 'marca' | 'resumo' }
 */
function anterior( aviso, revisoes, texto, agora, dias ) {
	var m, re,
		melhor = null,
		desde = agora - dias * DIA,
		base = normal( aviso.summary ),
		agulhas = ( aviso.match || [] ).map( normal );

	if ( !aviso.levels ) {
		return null;
	}

	function considerar( nivel, horario, fonte ) {
		if ( isNaN( horario ) || horario < desde || horario > agora + DIA ) {
			return;
		}
		if ( !melhor || nivel > melhor.nivel || ( nivel === melhor.nivel && horario > melhor.horario ) ) {
			melhor = { nivel: nivel, horario: horario, fonte: fonte };
		}
	}

	re = new RegExp( '<!-- ronda-aviso:' + escapar( aviso.id ) + '(?::(\\d))?:(\\d{4}-\\d{2}-\\d{2}) -->', 'g' );
	while ( ( m = re.exec( texto || '' ) ) ) {
		considerar( Number( m[ 1 ] || 1 ), Date.parse( m[ 2 ] + 'T12:00:00Z' ), 'marca' );
	}

	( revisoes || [] ).forEach( function ( r ) {
		var horario = Date.parse( r.timestamp );

		String( r.comment || '' ).split( ';' ).forEach( function ( parte ) {
			var p = normal( parte ).replace( /^bem[ -]?vindo\s*\+\s*/, '' ),
				nivel = /^segundo /.test( p ) ? 2 : /^terceiro /.test( p ) ? 3 : 1,
				nucleo = nivel > 1 ? p.replace( /^(segundo|terceiro) /, '' ) : p;

			if ( nucleo === base || agulhas.some( function ( a ) {
				return p.indexOf( a ) !== -1;
			} ) ) {
				considerar( nivel, horario, 'resumo' );
			}
		} );
	} );
	return melhor;
}

/**
 * O maior nível recebido em qualquer série (para a ficha do usuário e a pontuação).
 * @return {Object} { nivel: 0..3, aviso: item | null, horario }
 */
function maior( revisoes, texto, agora, dias ) {
	var res = { nivel: 0, aviso: null, horario: 0 };

	atalaia.catalogo.avisos.forEach( function ( a ) {
		var p = anterior( a, revisoes, texto, agora, dias );

		if ( p && ( p.nivel > res.nivel || ( p.nivel === res.nivel && p.horario > res.horario ) ) ) {
			res = { nivel: p.nivel, aviso: a, horario: p.horario };
		}
	} );
	return res;
}

/** Próximo nível; depois do 3º, sugere notificar vandalismo */
function sugerir( prev ) {
	if ( !prev ) {
		return { nivel: 1, notificar: false };
	}
	if ( prev.nivel >= 3 ) {
		return { nivel: 3, notificar: true };
	}
	return { nivel: prev.nivel + 1, notificar: false };
}

/**
 * Confirmações antes de avisar, como no Ronda e no Twinkle: o mesmo aviso nas
 * últimas 24 h, ou a discussão editada no último minuto.
 * @return {string[]}
 */
function confirmacoes( aviso, disc, agora ) {
	var res = [],
		ultima = disc.revisoes && disc.revisoes[ 0 ],
		base = normal( aviso.summary ),
		recente = aviso.levels ?
			anterior( aviso, disc.revisoes, disc.texto, agora, 1 ) :
			( disc.revisoes || [] ).some( function ( r ) {
				return Date.parse( r.timestamp ) > agora - DIA && normal( r.comment ).indexOf( base ) !== -1;
			} );

	if ( recente ) {
		res.push( atalaia.msg( 'acoes-aviso-repetido', aviso.label ) );
	}
	if ( ultima && Date.parse( ultima.timestamp ) > agora - 60000 ) {
		res.push( atalaia.msg( 'acoes-discussao-recente', ultima.user || '?' ) );
	}
	return res;
}

/**
 * Pedido em WP:Pedidos/Notificações de vandalismo a partir do modelo /Padrão da
 * página (o mesmo método do Ronda). Sem modelo, uma seção simples.
 */
function montarPedido( modelo, usuario, texto ) {
	var v = String( modelo || '' ).replace( /<\/?includeonly>/g, '' );

	if ( !v.trim() ) {
		return '== [[Special:Contributions/' + usuario + '|' + usuario + ']] ==\n' + texto + ' ' + ASSINATURA;
	}
	return v.replace( /(Nome( ou IP)?|página|Exemplo)/i, atalaia.literal( usuario ) )
		.replace( /Razão/i, atalaia.literal( texto ) );
}

atalaia.reversao = { plano: plano, resumo: resumoReversao };
atalaia.avisos = {
	anterior: anterior,
	maior: maior,
	sugerir: sugerir,
	montar: montar,
	resumo: resumoAviso,
	marca: marca,
	confirmacoes: confirmacoes,
	item: function ( id ) {
		return atalaia.catalogo.avisos.filter( function ( a ) {
			return a.id === id;
		} )[ 0 ] || null;
	}
};
atalaia.pedido = { montar: montarPedido };

/* ================================================================== *
 * Perfil do usuário (bloco Usuário e pontuação)
 * ================================================================== */

var UNIDADES = { second: 1e3, minute: 6e4, hour: 36e5, day: 864e5, week: 7 * 864e5, month: 30 * 864e5, year: 365 * 864e5 };

/**
 * Duração pedida de um bloqueio do registro (ms; Infinity se indefinido ou desconhecido):
 * pela expiração gravada nos detalhes ou pelo texto da duração ("31 hours").
 */
function duracaoPedida( e ) {
	var p = e.params || {},
		ini = Date.parse( e.timestamp ),
		fim = p.expiry ? Date.parse( p.expiry ) : NaN,
		m = String( p.duration || '' ).trim().toLowerCase().match( /^(\d+(?:\.\d+)?)\s*(second|minute|hour|day|week|month|year)s?$/ );

	if ( !isNaN( fim ) && !isNaN( ini ) ) {
		return fim - ini;
	}
	return m ? parseFloat( m[ 1 ] ) * UNIDADES[ m[ 2 ] ] : Infinity;
}

/**
 * Quanto um bloqueio durou de fato: a duração pedida ou, se foi desfeito antes, até o
 * desbloqueio (o primeiro depois dele e antes do bloqueio seguinte).
 * @param {Object} e Bloqueio do registro
 * @param {Object[]} log Registro de bloqueios do usuário, do mais novo para o mais antigo
 * @return {number} ms
 */
function duracaoEfetiva( e, log ) {
	var ini = Date.parse( e.timestamp ),
		dur = duracaoPedida( e ),
		seguintes = log.filter( function ( x ) {
			return Date.parse( x.timestamp ) > ini;
		} ).sort( function ( a, b ) {
			return Date.parse( a.timestamp ) - Date.parse( b.timestamp );
		} ),
		i;

	for ( i = 0; i < seguintes.length; i++ ) {
		if ( seguintes[ i ].action === 'block' ) {
			break;
		}
		if ( seguintes[ i ].action === 'unblock' ) {
			return Math.min( dur, Date.parse( seguintes[ i ].timestamp ) - ini );
		}
	}
	return dur;
}

/**
 * Resume os dados de um usuário para o bloco Usuário e para a pontuação.
 * @param {Object} d { blocks, logevents, usercontribs, abuselog, users, globaluserinfo, globalblocks }
 * @param {number} agora
 * @return {Object} { bloqueado, bloqueioAtual, bloqueios, ultimoBloqueio, revertidas,
 *   contribuicoes, contadas, filtros, filtrosLista, info }
 */
function calcularPerfil( d, agora ) {
	var log = ( d.logevents || [] ).filter( function ( e ) {
			return e.type === 'block';
		} ),
		minimo = ( ( atalaia.config.pontuacao || {} ).bloqueioMinimo || 0 ) * 6e4,
		// Bloqueios que duraram menos que o mínimo (1 hora), pela duração ou porque foram
		// desfeitos logo, não contam: costumam ser erros corrigidos
		bloqueiosFeitos = log.filter( function ( e ) {
			return e.action === 'block' && duracaoEfetiva( e, log ) >= minimo;
		} ),
		contribs = d.usercontribs || [],
		revertidas = contribs.filter( function ( c ) {
			return ( c.tags || [] ).indexOf( 'mw-reverted' ) !== -1;
		} ).length,
		desde = agora - 30 * DIA,
		filtros = ( d.abuselog || [] ).filter( function ( a ) {
			return Date.parse( a.timestamp ) >= desde;
		} ),
		u = ( d.users || [] )[ 0 ] || null,
		atual = ( d.blocks || [] )[ 0 ] || null,
		gui = d.globaluserinfo || {},
		esta = mw.config.get( 'wgDBname' ),
		outras = ( gui.merged || [] ).filter( function ( w ) {
			return w.blocked && w.wiki !== esta;
		} ).map( function ( w ) {
			return { wiki: w.wiki, url: w.url || '', expiry: w.blocked.expiry || '', motivo: w.blocked.reason || '' };
		} );

	return {
		bloqueado: !!atual,
		bloqueioAtual: atual,
		bloqueios: bloqueiosFeitos.length,
		// Datas (ms) dos bloqueios anteriores, para a pontuação pela idade; o em vigor fica fora
		datasBloqueios: bloqueiosFeitos.filter( function ( e ) {
			return !atual || e.timestamp !== atual.timestamp;
		} ).map( function ( e ) {
			return Date.parse( e.timestamp );
		} ).filter( function ( t ) {
			return !isNaN( t );
		} ),
		ultimoBloqueio: bloqueiosFeitos[ 0 ] || null,
		registroBloqueios: log.slice( 0, 5 ),
		revertidas: contribs.length >= 5 ? revertidas / contribs.length : 0,
		contadas: contribs.length,
		numRevertidas: revertidas,
		contribuicoes: contribs,
		filtros: filtros.length,
		filtrosLista: filtros.slice( 0, 5 ),
		// Fora desta wiki: conta travada globalmente, bloqueios globais e bloqueios em outras wikis
		travada: gui.locked !== undefined && gui.locked !== false,
		bloqueiosGlobais: d.globalblocks || [],
		outrasWikis: outras,
		info: u && !u.missing && !u.invalid ? {
			editcount: typeof u.editcount === 'number' ? u.editcount : null,
			registration: u.registration || null,
			groups: u.groups || [],
			gender: u.gender || null
		} : null
	};
}

/**
 * Avisos recebidos na janela, um por mudança na discussão (para a lista do bloco Usuário).
 * @return {Array} [ { aviso, nivel, horario, por } ], do mais novo para o mais antigo
 */
function avisosRecebidos( revisoes, agora, dias ) {
	var res = [],
		desde = agora - dias * DIA;

	( revisoes || [] ).forEach( function ( r ) {
		var h = Date.parse( r.timestamp );

		if ( isNaN( h ) || h < desde ) {
			return;
		}
		atalaia.catalogo.avisos.some( function ( a ) {
			var p = anterior( a, [ r ], '', agora, dias );

			if ( p ) {
				res.push( { aviso: a, nivel: a.levels ? p.nivel : null, horario: h, por: r.user || '' } );
				return true;
			}
			return false;
		} );
	} );
	return res;
}

atalaia.perfil = { calcular: calcularPerfil, avisos: avisosRecebidos, duracaoEfetiva: duracaoEfetiva };

/* ================================================================== *
 * Operações (rede)
 * ================================================================== */

/** Níveis de aviso já conhecidos por usuário: { usuario: { nivel, aviso, horario } } */
atalaia.niveis = {};
/** Perfis já carregados: { usuario: perfil } */
atalaia.perfis = {};

/** Avisa o histórico da sessão (bloco Sessão) do que foi gravado */
function feito( registro ) {
	mw.hook( 'atalaia.feito' ).fire( $.extend( { horario: Date.now() }, registro ) );
}

/** Revisão gravada a partir da resposta da API (edit, rollback) */
function novaRevisao( r ) {
	return ( r && r.edit && r.edit.newrevid ) || ( r && r.rollback && r.rollback.revid ) || null;
}

/** Histórico (50 últimas) e texto atual da discussão do usuário, com cache */
function discussao( usuario, atualizar ) {
	var titulo = atalaia.discussao( usuario ),
		chave = 'disc:' + usuario;

	if ( atualizar ) {
		atalaia.esquecer( chave );
	}
	return atalaia.memo( chave, function () {
		return $.when(
			atalaia.api.get( { action: 'query', titles: titulo, prop: 'revisions', rvprop: 'timestamp|comment|user', rvlimit: 50 } ),
			atalaia.api.get( { action: 'query', titles: titulo, prop: 'revisions', rvprop: 'content', rvslots: 'main' } )
		).then( function ( a, b ) {
			var h = ( a[ 0 ] || a ).query.pages[ 0 ],
				c = ( b[ 0 ] || b ).query.pages[ 0 ],
				disc = {
					titulo: titulo,
					existe: !h.missing,
					revisoes: h.revisions || [],
					texto: c.revisions ? c.revisions[ 0 ].slots.main.content : ''
				};

			atalaia.niveis[ usuario ] = maior( disc.revisoes, disc.texto, Date.now(), cfgAvisos().janela );
			return disc;
		} );
	} );
}

/**
 * Bloqueios (atual e anteriores), últimas 50 contribuições, filtro de abusos (30 dias)
 * e dados da conta, com cache. O resultado também entra na pontuação das próximas
 * edições do usuário (atalaia.perfis).
 */
function perfil( usuario ) {
	return atalaia.memo( 'perfil:' + usuario, function () {
		var conta = !atalaia.ehIP( usuario ),
			principal = atalaia.api.get( $.extend( {
				action: 'query',
				list: 'blocks|logevents|usercontribs' + ( conta ? '|users' : '' ),
				bkusers: usuario,
				bkprop: 'id|by|timestamp|expiry|reason|flags',
				letype: 'block',
				letitle: ( mw.config.get( 'wgFormattedNamespaces' ) || {} )[ 2 ] + ':' + usuario,
				leprop: 'type|user|timestamp|comment|details',
				lelimit: 20,
				ucuser: usuario,
				ucprop: 'ids|title|timestamp|tags|sizediff|comment',
				uclimit: 50
			}, conta ? { ususers: usuario, usprop: 'editcount|registration|groups|gender' } : {} ) ),
			// O registro do filtro de abusos fica à parte: sem permissão, o resto continua
			filtros = atalaia.api.get( {
				action: 'query',
				list: 'abuselog',
				afluser: usuario,
				afllimit: 50,
				aflprop: 'ids|filter|timestamp|title|action|result'
			} ).then( function ( d ) {
				return ( d.query && d.query.abuselog ) || [];
			}, function () {
				return $.Deferred().resolve( [] ).promise();
			} );

		return $.when( principal, filtros, global( usuario, conta ) ).then( function ( a, abuselog, g ) {
			var q = ( ( a && a[ 0 ] ) || a || {} ).query || {},
				p = calcularPerfil( {
					blocks: q.blocks,
					logevents: q.logevents,
					usercontribs: q.usercontribs,
					users: q.users,
					abuselog: abuselog,
					globaluserinfo: g.info,
					globalblocks: g.bloqueios
				}, Date.now() );

			atalaia.perfis[ usuario ] = p;
			return p;
		} );
	} );
}

/**
 * Fora desta wiki: conta global (travada? bloqueada em quais wikis?) e bloqueios
 * globais. Cada consulta falha sozinha, sem derrubar o resto do perfil.
 * @return {jQuery.Promise} resolve com { info, bloqueios }
 */
function global( usuario, conta ) {
	function suave( p ) {
		return p.then( null, function () {
			return $.Deferred().resolve( null ).promise();
		} );
	}
	return $.when(
		conta ? suave( atalaia.api.get( { action: 'query', meta: 'globaluserinfo', guiuser: usuario, guiprop: 'merged' } ) ) : null,
		suave( atalaia.api.get( $.extend( { action: 'query', list: 'globalblocks', bgprop: 'target|by|expiry|reason|timestamp' },
			conta ? { bgtargets: usuario } : { bgip: usuario } ) ) )
	).then( function ( a, b ) {
		var gi = a && ( ( a[ 0 ] || a ).query || {} ).globaluserinfo,
			gb = b && ( ( b[ 0 ] || b ).query || {} ).globalblocks;

		return { info: gi && !gi.missing ? gi : null, bloqueios: gb || [] };
	} );
}

/**
 * Histórico atual da página (para conferir a edição antes de mostrá-la e para o
 * bloco Página). Sem cache longo: cada abertura consulta de novo.
 */
function historicoPagina( titulo ) {
	return atalaia.api.get( {
		action: 'query',
		titles: titulo,
		prop: 'revisions|info',
		rvprop: 'ids|user|timestamp|size|comment|tags',
		rvlimit: 50,
		inprop: 'protection|watchers'
	} ).then( function ( d ) {
		var p = ( ( d.query && d.query.pages ) || [] )[ 0 ] || {};

		return { pagina: p, revs: p.missing ? [] : ( p.revisions || [] ) };
	} );
}

/**
 * Reverte as edições do usuário do item.
 * @param {Object} item
 * @param {string} modo 'vandalismo' | 'normal' | 'bf' | 'aviso' (com o motivo = rótulo do aviso)
 * @param {string} [motivo]
 * @param {boolean} [rapida] Usar a reversão rápida (rollback), se houver o direito
 * @return {jQuery.Promise} resolve com o plano
 */
function reverter( item, modo, motivo, rapida ) {
	var cfg = atalaia.config.revert;

	return atalaia.api.get( {
		action: 'query',
		titles: item.pagina,
		prop: 'revisions',
		rvprop: 'ids|user|timestamp',
		rvlimit: 50
	} ).then( function ( d ) {
		var revs = ( ( d.query.pages || [] )[ 0 ] || {} ).revisions || [],
			p = plano( revs, item.usuario ),
			rollback = ( modo === 'vandalismo' || rapida ) && atalaia.can( 'rollback' ),
			tpl = modo === 'bf' ? cfg.agfSummary : modo === 'vandalismo' ? cfg.vandalSummary :
				modo === 'aviso' ? cfg.warnSummary : cfg.summary,
			resumo;

		if ( !p.ok ) {
			return $.Deferred().reject( 'atalaia-reversao', { error: { info: p.motivo } } ).promise();
		}
		resumo = resumoReversao( tpl, p.boa.user, item.usuario, p.boa.revid, motivo );

		function registrar( r ) {
			feito( { tipo: 'reversao', titulo: item.pagina, usuario: item.usuario, revid: novaRevisao( r ), contagem: p.contagem } );
			return p;
		}
		if ( rollback ) {
			return atalaia.post( {
				action: 'rollback',
				title: item.pagina,
				user: item.usuario,
				summary: resumo,
				watchlist: atalaia.config.watchlist
			}, 'rollback' ).then( registrar );
		}
		return atalaia.post( {
			action: 'edit',
			title: item.pagina,
			undo: p.ultima.revid,
			undoafter: p.boa.revid,
			summary: resumo,
			nocreate: true,
			watchlist: atalaia.config.watchlist
		} ).then( function ( r ) {
			p.patrulhar = cfg.patrol;
			return registrar( r );
		} );
	} );
}

/** Marca como patrulhadas as versões do item (precisa do direito patrol) */
function patrulhar( item ) {
	var revids = ( item.revids && item.revids.length ? item.revids : [ item.revid ] ).filter( Boolean );

	if ( !atalaia.can( 'patrol' ) || !revids.length ) {
		return $.Deferred().resolve( 0 ).promise();
	}
	return $.when.apply( $, revids.map( function ( revid ) {
		return atalaia.api.postWithToken( 'patrol', { action: 'patrol', revid: revid } ).then( null, function () {
			return $.Deferred().resolve().promise(); // já patrulhada etc.
		} );
	} ) ).then( function () {
		item.patrulhada = true;
		feito( { tipo: 'patrulha', titulo: item.pagina, usuario: item.usuario } );
		return revids.length;
	} );
}

/**
 * Envia um aviso à discussão do usuário. No primeiro aviso (nível 1, discussão ainda
 * inexistente), as boas-vindas ({{subst:bv}}) vão junto, como pede WP:AU.
 */
function enviarAviso( usuario, aviso, nivel, pagina, disc ) {
	var texto = montar( aviso, nivel, { pagina: pagina || '' }, { marca: cfgAvisos().marca } ),
		comBoasVindas = cfgAvisos().boasVindas && aviso.welcome !== false && ( !aviso.levels || nivel === 1 ) &&
			!!disc && !disc.existe,
		resumo = resumoAviso( aviso, nivel );

	if ( comBoasVindas ) {
		texto = '{{subst:' + atalaia.catalogo.boasVindas[ atalaia.ehIP( usuario ) ? 'ip' : 'usuario' ] + '}}\n\n' + texto;
		resumo = 'Bem-vindo + ' + resumo;
	}
	return atalaia.post( {
		action: 'edit',
		title: atalaia.discussao( usuario ),
		appendtext: ( disc && disc.existe ? '\n\n' : '' ) + texto,
		summary: resumo,
		watchlist: atalaia.config.watchlist
	} ).then( function ( r ) {
		atalaia.esquecer( 'disc:' + usuario );
		atalaia.niveis[ usuario ] = { nivel: aviso.levels ? Math.max( nivel, ( atalaia.niveis[ usuario ] || {} ).nivel || 0 ) :
			( atalaia.niveis[ usuario ] || {} ).nivel || 0, aviso: aviso, horario: Date.now() };
		feito( { tipo: 'aviso', titulo: atalaia.discussao( usuario ), usuario: usuario, revid: novaRevisao( r ),
			detalhe: aviso.label + ( aviso.levels ? ' · ' + nivel : '' ) } );
		return r;
	} );
}

function notificarVandalismo( usuario, texto ) {
	var pagina = cfgAvisos().vandalismPage;

	return atalaia.api.get( {
		action: 'query',
		titles: pagina + '/Padrão',
		prop: 'revisions',
		rvprop: 'content',
		rvslots: 'main'
	} ).then( function ( d ) {
		var p = d.query.pages[ 0 ],
			modelo = p.revisions ? p.revisions[ 0 ].slots.main.content : '';

		return atalaia.post( {
			action: 'edit',
			title: pagina,
			appendtext: '\n' + montarPedido( modelo, usuario, texto ),
			summary: 'Pedido: vandalismo — [[Special:Contributions/' + usuario + '|' + usuario + ']]',
			watchlist: atalaia.config.watchlist
		} ).then( function ( r ) {
			feito( { tipo: 'pedido', titulo: pagina, usuario: usuario, revid: novaRevisao( r ) } );
			return r;
		} );
	} );
}

function agradecer( item ) {
	return atalaia.post( { action: 'thank', rev: item.revid, source: 'atalaia' } ).then( function ( r ) {
		feito( { tipo: 'agradecimento', titulo: item.pagina, usuario: item.usuario } );
		return r;
	} );
}

/** Boas-vindas numa discussão que ainda não existe */
function boasVindas( usuario ) {
	return atalaia.post( {
		action: 'edit',
		title: atalaia.discussao( usuario ),
		appendtext: '{{subst:' + atalaia.catalogo.boasVindas[ atalaia.ehIP( usuario ) ? 'ip' : 'usuario' ] + '}}',
		summary: 'Mensagem de boas-vindas a novo usuário',
		createonly: true,
		watchlist: atalaia.config.watchlist
	} ).then( function ( r ) {
		atalaia.esquecer( 'disc:' + usuario );
		feito( { tipo: 'boas-vindas', titulo: atalaia.discussao( usuario ), usuario: usuario, revid: novaRevisao( r ) } );
		return r;
	} );
}

/**
 * Bloqueia e, se pedido, notifica na discussão com a mesma série do aviso
 * ({{subst:Aviso-vandalismo|b|página|tempo=…}}).
 * @param {Object} o { usuario, expiry, rotulo (duração legível), motivo, nocreate, autoblock,
 *   notificar: boolean, serie: item do catálogo, pagina }
 */
function bloquear( o ) {
	return atalaia.post( {
		action: 'block',
		user: o.usuario,
		expiry: o.expiry,
		reason: o.motivo,
		nocreate: o.nocreate ? true : undefined,
		autoblock: o.autoblock ? true : undefined,
		allowusertalk: true
	} ).then( function ( r ) {
		feito( { tipo: 'bloqueio', titulo: 'Special:Contributions/' + o.usuario, usuario: o.usuario, detalhe: o.rotulo } );
		atalaia.esquecer( 'perfil:' + o.usuario );
		if ( !o.notificar ) {
			return r;
		}
		return atalaia.post( {
			action: 'edit',
			title: atalaia.discussao( o.usuario ),
			appendtext: '\n\n{{subst:' + preencher( ( o.serie && o.serie.bloqueio ? o.serie.levels[ 1 ].split( '|' )[ 0 ] :
				'Aviso-vandalismo' ) + '|b|$pagina|tempo=$tempo', { pagina: o.pagina || '', tempo: o.rotulo } ) + '}} ~~' + '~~',
			summary: 'Notificação de bloqueio',
			watchlist: atalaia.config.watchlist
		} ).then( function ( r2 ) {
			feito( { tipo: 'aviso', titulo: atalaia.discussao( o.usuario ), usuario: o.usuario, revid: novaRevisao( r2 ),
				detalhe: atalaia.msg( 'acoes-notificacao-bloqueio' ) } );
			return r2;
		} );
	} );
}

/** Desfaz uma edição gravada pelo Atalaia (histórico da sessão) */
function desfazer( registro ) {
	return atalaia.post( {
		action: 'edit',
		title: registro.titulo,
		undo: registro.revid,
		summary: atalaia.msg( 'acoes-resumo-desfazer' ),
		nocreate: true,
		watchlist: atalaia.config.watchlist
	} ).then( function ( r ) {
		feito( { tipo: 'desfeito', titulo: registro.titulo, usuario: registro.usuario, revid: novaRevisao( r ) } );
		return r;
	} );
}

atalaia.operacoes = {
	discussao: discussao,
	perfil: perfil,
	historicoPagina: historicoPagina,
	reverter: reverter,
	patrulhar: patrulhar,
	enviarAviso: enviarAviso,
	notificarVandalismo: notificarVandalismo,
	agradecer: agradecer,
	boasVindas: boasVindas,
	bloquear: bloquear,
	desfazer: desfazer
};

/* ================================================================== *
 * Diálogos
 * ================================================================== */

function linha( rotulo, $controle ) {
	return $( '<label class="atalaia-linha"></label>' ).append( $( '<span></span>' ).text( rotulo ), $controle );
}

/** Pergunta um texto (motivo); done( texto ) */
function perguntar( titulo, rotulo, valor, obrigatorio, feitoFn ) {
	var $campo = $( '<input type="text" class="atalaia-campo">' ).val( valor || '' ),
		$dlg;

	function ok() {
		var v = $campo.val().trim();

		if ( obrigatorio && !v ) {
			$campo.addClass( 'ui-state-error' );
			return;
		}
		atalaia.fechar( $dlg );
		feitoFn( v );
	}
	$campo.on( 'keydown', function ( e ) {
		if ( e.key === 'Enter' ) {
			ok();
		}
	} );
	$dlg = atalaia.dialogo( {
		title: titulo,
		width: 480,
		content: linha( rotulo, $campo ),
		buttons: [
			{ text: atalaia.msg( 'core-ok' ), 'class': 'ui-priority-primary ui-button-blue', click: ok },
			{ text: atalaia.msg( 'core-cancelar' ), click: function () {
				atalaia.fechar( $dlg );
			} }
		]
	} );
	$campo.trigger( 'focus' );
	return $dlg;
}

/** Confirmação simples; sim() se confirmar */
function confirmar( titulo, linhas, rotulo, sim ) {
	var $dlg = atalaia.dialogo( {
		title: titulo,
		width: 460,
		content: $( '<div></div>' ).append( linhas.map( function ( l ) {
			return $( '<p></p>' ).text( l );
		} ) ),
		buttons: [
			{ text: rotulo, 'class': 'ui-priority-primary ui-button-blue', click: function () {
				atalaia.fechar( $dlg );
				sim();
			} },
			{ text: atalaia.msg( 'core-cancelar' ), click: function () {
				atalaia.fechar( $dlg );
			} }
		]
	} );
	return $dlg;
}

/** <select> com os avisos agrupados como em WP:AU */
function seletorAvisos( filtro ) {
	var $s = $( '<select class="atalaia-campo"></select>' );

	atalaia.catalogo.GRUPOS.forEach( function ( g ) {
		var itens = atalaia.catalogo.avisos.filter( function ( a ) {
			return a.grupo === g && ( !filtro || filtro( a ) );
		} );

		if ( itens.length ) {
			$( '<optgroup></optgroup>' ).attr( 'label', g ).append( itens.map( function ( a ) {
				return $( '<option></option>' ).val( a.id ).text( a.label + ( a.levels ? '' : ' ' + atalaia.msg( 'acoes-nivel-unico' ) ) )
					.attr( 'title', a.title || '' );
			} ) ).appendTo( $s );
		}
	} );
	return $s;
}

/** Usuário com direito de bloquear e limites de reversor (sem ser administrador) */
function limitesBloqueio() {
	return ( mw.config.get( 'wgUserGroups' ) || [] ).indexOf( 'sysop' ) === -1;
}

/**
 * Diálogo de bloqueio (sem o Ronda). Para quem tem o direito "block" sem ser
 * administrador (reversores), os mesmos limites do Ronda e da política: só IPs e
 * contas não confirmadas, até 24 horas, por vandalismo.
 */
function dialogoBloqueio( item, app, serie ) {
	var limitado = limitesBloqueio(),
		usuario = item.usuario,
		conta = !item.anonimo && !item.temporario,
		info = item.info || ( atalaia.perfis[ usuario ] || {} ).info,
		confirmado = conta && info && ( info.groups || [] ).some( function ( g ) {
			return g === 'autoconfirmed' || g === 'confirmed';
		} ),
		duracoes = limitado ? [ [ '1 hour', '1 hora' ], [ '2 hours', '2 horas' ], [ '6 hours', '6 horas' ], [ '12 hours', '12 horas' ], [ '24 hours', '24 horas' ] ] :
			[ [ '31 hours', '31 horas' ], [ '3 days', '3 dias' ], [ '1 week', '1 semana' ], [ '2 weeks', '2 semanas' ], [ '1 month', '1 mês' ],
				[ '3 months', '3 meses' ] ].concat( conta ? [ [ 'infinite', 'indefinidamente' ] ] : [] ),
		$dur = $( '<select class="atalaia-campo"></select>' ).append( duracoes.map( function ( d ) {
			return $( '<option></option>' ).val( d[ 0 ] ).text( d[ 1 ] );
		} ) ),
		$motivo = $( '<input type="text" class="atalaia-campo">' ).val( '[[WP:VANDAL|Vandalismo]]' ).prop( 'readonly', limitado ),
		$nocreate = $( '<input type="checkbox">' ).prop( 'checked', true ),
		$autoblock = $( '<input type="checkbox">' ).prop( 'checked', conta ),
		$notificar = $( '<input type="checkbox">' ).prop( 'checked', true ),
		$dlg;

	if ( !atalaia.can( 'block' ) ) {
		dialogoNotificar( item, app );
		return null;
	}
	if ( limitado && confirmado ) {
		atalaia.avisar( atalaia.msg( 'acoes-bloqueio-limite' ), 'warn' );
		dialogoNotificar( item, app );
		return null;
	}
	$dur.val( limitado ? '24 hours' : ( conta ? '1 week' : '31 hours' ) );

	function vai() {
		atalaia.fechar( $dlg );
		app.status( item, '', atalaia.msg( 'acoes-bloqueando', usuario ) );
		bloquear( {
			usuario: usuario,
			expiry: $dur.val(),
			rotulo: $dur.find( 'option:selected' ).text(),
			motivo: $motivo.val().trim(),
			nocreate: $nocreate.prop( 'checked' ),
			autoblock: $autoblock.prop( 'checked' ),
			notificar: $notificar.prop( 'checked' ),
			serie: serie,
			pagina: item.pagina
		} ).then( function () {
			app.status( item, 'ok', atalaia.msg( 'acoes-bloqueado', usuario, $dur.find( 'option:selected' ).text() ) );
			app.depois( item, 'bloquear' );
		}, function ( c, d ) {
			app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
		} );
	}

	$dlg = atalaia.dialogo( {
		title: atalaia.msg( 'acoes-bloquear-titulo', usuario ),
		width: 480,
		content: [
			limitado ? $( '<p class="atalaia-dica"></p>' ).text( atalaia.msg( 'acoes-bloqueio-reversor' ) ) : null,
			linha( atalaia.msg( 'acoes-duracao' ), $dur ),
			linha( atalaia.msg( 'acoes-motivo-bloqueio' ), $motivo ),
			$( '<label class="atalaia-check"></label>' ).append( $nocreate, document.createTextNode( atalaia.msg( 'acoes-impedir-contas' ) ) ),
			conta ? $( '<label class="atalaia-check"></label>' ).append( $autoblock, document.createTextNode( atalaia.msg( 'acoes-autobloqueio' ) ) ) : null,
			$( '<label class="atalaia-check"></label>' ).append( $notificar, document.createTextNode( atalaia.msg( 'acoes-notificar-bloqueio' ) ) )
		],
		buttons: [
			{ text: atalaia.msg( 'acoes-bloquear' ), 'class': 'ui-priority-primary ui-button-red', click: vai },
			{ text: atalaia.msg( 'core-cancelar' ), click: function () {
				atalaia.fechar( $dlg );
			} }
		]
	} );
	return $dlg;
}

/** Bloquear: o módulo do Ronda, se ele estiver instalado; senão, o diálogo do Atalaia */
function abrirBloqueio( item, app, serie ) {
	if ( atalaia.ronda && atalaia.ronda.abrirModulo && atalaia.ronda.abrirModulo( item, 'bloqueio' ) ) {
		return;
	}
	dialogoBloqueio( item, app, serie );
}

/**
 * Sugestão de bloqueio: o usuário já recebeu o último aviso (nível 3). Oferece
 * bloquear (com o direito), notificar vandalismo ou avisar mesmo assim.
 * @param {Function} [avisarMesmoAssim]
 */
function sugerirBloqueio( item, app, serie, avisarMesmoAssim ) {
	var podeBloquear = atalaia.can( 'block' ),
		botoes = [],
		$dlg;

	if ( podeBloquear ) {
		botoes.push( { text: atalaia.msg( 'acoes-bloquear' ), 'class': 'ui-priority-primary ui-button-red', click: function () {
			atalaia.fechar( $dlg );
			abrirBloqueio( item, app, serie );
		} } );
	}
	botoes.push( { text: atalaia.msg( 'acao-notificar' ), 'class': podeBloquear ? '' : 'ui-priority-primary ui-button-blue', click: function () {
		atalaia.fechar( $dlg );
		dialogoNotificar( item, app );
	} } );
	if ( avisarMesmoAssim ) {
		botoes.push( { text: atalaia.msg( 'acoes-avisar-mesmo-assim' ), click: function () {
			atalaia.fechar( $dlg );
			avisarMesmoAssim();
		} } );
	}
	botoes.push( { text: atalaia.msg( 'core-cancelar' ), click: function () {
		atalaia.fechar( $dlg );
	} } );
	app.status( item, 'aviso', atalaia.msg( 'acoes-ja-tem-nivel-3' ) );
	$dlg = atalaia.dialogo( {
		title: atalaia.msg( 'acoes-sugestao-bloqueio-titulo', item.usuario ),
		width: 500,
		content: [
			$( '<p></p>' ).text( atalaia.msg( 'acoes-sugestao-bloqueio' ) ),
			$( '<p class="atalaia-dica"></p>' ).text( atalaia.msg( podeBloquear ? 'acoes-sugestao-pode' : 'acoes-sugestao-nao-pode' ) )
		],
		buttons: botoes
	} );
	return $dlg;
}

/** O usuário já tem o nível 3 (em qualquer série) dentro da janela? */
function jaTemNivel3( disc ) {
	return maior( disc.revisoes, disc.texto, Date.now(), cfgAvisos().janela ).nivel >= 3;
}

/**
 * Diálogo do Avisar do Atalaia: escolhe o aviso (agrupado como em WP:AU) e o nível
 * (o sugerido vem marcado). Se o usuário já recebeu o último aviso, sugere o bloqueio.
 */
function dialogoAviso( item, app, pre ) {
	var usuario = item.usuario,
		$aviso = seletorAvisos( function ( a ) {
			return a.ip === undefined || a.ip === !!( item.anonimo || item.temporario );
		} ),
		$nivel = $( '<select class="atalaia-campo"></select>' ),
		$pagina = $( '<input type="text" class="atalaia-campo">' ).val( item.pagina ),
		$info = $( '<p class="atalaia-dica"></p>' ),
		$dlg, disc = null;

	$aviso.val( pre || 'vandalismo' );

	function atualizar() {
		var a = atalaia.avisos.item( $aviso.val() ),
			prev, s;

		$nivel.empty().prop( 'disabled', !a.levels );
		if ( !a.levels ) {
			$info.text( '' );
			return;
		}
		[ 1, 2, 3 ].forEach( function ( n ) {
			$( '<option></option>' ).val( n ).text( atalaia.msg( 'acoes-nivel', n ) ).appendTo( $nivel );
		} );
		if ( !disc ) {
			$info.text( atalaia.msg( 'core-carregando' ) );
			return;
		}
		prev = anterior( a, disc.revisoes, disc.texto, Date.now(), cfgAvisos().janela );
		s = sugerir( prev );
		$nivel.val( s.nivel );
		$info.text( prev ?
			atalaia.msg( 'acoes-ultimo-nivel', a.label, prev.nivel, new Date( prev.horario ).toLocaleDateString() ) +
				( s.notificar ? ' ' + atalaia.msg( 'acoes-sugere-notificar' ) : '' ) :
			atalaia.msg( 'acoes-sem-aviso-anterior', cfgAvisos().janela ) );
	}

	function enviar() {
		var a = atalaia.avisos.item( $aviso.val() ),
			nivel = a.levels ? Number( $nivel.val() ) : null,
			alertas = disc ? confirmacoes( a, disc, Date.now() ) : [];

		function vai() {
			app.status( item, '', atalaia.msg( 'acoes-avisando', usuario ) );
			enviarAviso( usuario, a, nivel, $pagina.val().trim(), disc ).then( function () {
				app.status( item, 'ok', atalaia.msg( 'acoes-avisado', usuario, a.label ) );
				app.depois( item, 'avisar' );
			}, function ( c, d ) {
				app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
			} );
		}

		function confirmarEVai() {
			if ( alertas.length && cfgAvisos().confirmar ) {
				confirmar( atalaia.msg( 'acoes-confirmar' ), alertas, atalaia.msg( 'acoes-avisar-mesmo-assim' ), vai );
			} else {
				vai();
			}
		}

		atalaia.fechar( $dlg );
		if ( disc && cfgAvisos().sugerirBloqueio && jaTemNivel3( disc ) ) {
			sugerirBloqueio( item, app, a, confirmarEVai );
			return;
		}
		confirmarEVai();
	}

	$aviso.on( 'change', atualizar );
	$dlg = atalaia.dialogo( {
		title: atalaia.msg( 'acoes-avisar-titulo', usuario ),
		width: 500,
		content: [
			linha( atalaia.msg( 'acoes-aviso' ), $aviso ),
			linha( atalaia.msg( 'acoes-nivel-rotulo' ), $nivel ),
			linha( atalaia.msg( 'acoes-pagina' ), $pagina ),
			$info
		],
		buttons: [
			{ text: atalaia.msg( 'acoes-avisar' ), 'class': 'ui-priority-primary ui-button-blue', click: enviar },
			{ text: atalaia.msg( 'core-cancelar' ), click: function () {
				atalaia.fechar( $dlg );
			} }
		]
	} );
	atualizar();
	discussao( usuario ).then( function ( d ) {
		disc = d;
		atualizar();
	}, function () {
		disc = { existe: false, revisoes: [], texto: '' };
		atualizar();
	} );
	return $dlg;
}

/** Diálogo de notificação de vandalismo */
function dialogoNotificar( item, app ) {
	return perguntar( atalaia.msg( 'acoes-notificar-titulo', item.usuario ), atalaia.msg( 'acoes-notificar-rotulo' ),
		atalaia.msg( 'acoes-notificar-texto', item.pagina ), true, function ( texto ) {
			app.status( item, '', atalaia.msg( 'acoes-notificando' ) );
			notificarVandalismo( item.usuario, texto ).then( function () {
				app.status( item, 'ok', atalaia.msg( 'acoes-notificado', item.usuario ) );
				app.depois( item, 'notificar' );
			}, function ( c, d ) {
				app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
			} );
		} );
}

/**
 * Abre o Avisar: o do Ronda, se ele estiver instalado e a opção ligada; senão, o do Atalaia.
 */
function abrirAviso( item, app, pre ) {
	if ( atalaia.ronda && atalaia.ronda.usarAvisar() ) {
		atalaia.ronda.abrirAvisar( item, pre );
		return;
	}
	dialogoAviso( item, app, pre );
}

/**
 * Aviso automático, no nível sugerido, depois de uma reversão. Se o usuário já tem
 * o último aviso, sugere o bloqueio (ou a notificação) em vez de avisar de novo.
 * @param {Object} aviso Item do catálogo
 */
function avisarDepois( item, app, aviso ) {
	return discussao( item.usuario, true ).then( function ( disc ) {
		var prev = anterior( aviso, disc.revisoes, disc.texto, Date.now(), cfgAvisos().janela ),
			s = sugerir( prev ),
			nivel = aviso.levels ? s.nivel : null;

		if ( s.notificar || ( cfgAvisos().sugerirBloqueio && jaTemNivel3( disc ) ) ) {
			if ( cfgAvisos().sugerirBloqueio ) {
				sugerirBloqueio( item, app, aviso, null );
			} else {
				app.status( item, 'aviso', atalaia.msg( 'acoes-ja-tem-nivel-3' ) );
				dialogoNotificar( item, app );
			}
			return;
		}
		if ( confirmacoes( aviso, disc, Date.now() ).length ) {
			app.status( item, 'aviso', atalaia.msg( 'acoes-aviso-pulado' ) );
			app.depois( item, 'reverter' );
			return;
		}
		return enviarAviso( item.usuario, aviso, nivel, item.pagina, disc ).then( function () {
			app.status( item, 'ok', nivel ? atalaia.msg( 'acoes-revertido-e-avisado', nivel ) : atalaia.msg( 'acoes-revertido-e-avisado-unico', aviso.label ) );
			app.depois( item, 'reverter-avisar' );
		} );
	} ).then( null, function ( c, d ) {
		app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
	} );
}

/* ---------------- Confirmação ao reverter contas de confiança ---------------- */

/** Grupos que pedem confirmação antes de reverter, conforme quem patrulha */
function gruposConfirmar() {
	var c = atalaia.config.revert,
		admin = ( mw.config.get( 'wgUserGroups' ) || [] ).indexOf( 'sysop' ) !== -1;

	return ( admin ? c.confirmarGruposAdmin : c.confirmarGrupos ) || [];
}

/** Nome legível de um grupo ("administrador(a)"), ou o próprio id */
function nomeGrupo( g ) {
	var k = 'grupo-' + g;

	return atalaia.messages[ k ] ? atalaia.msg( k ) : g;
}

/**
 * Chama fn() já, ou depois de confirmar, se o usuário do item for de um dos grupos de
 * confiança (autorrevisores, reversores e administradores; para administradores,
 * só outros administradores). Sem os dados da conta, busca; se falhar, não pergunta.
 */
function confirmarReversao( item, fn ) {
	var lista = gruposConfirmar(),
		dados;

	if ( !lista.length || item.anonimo || item.temporario ) {
		fn();
		return;
	}
	dados = item.info ? $.Deferred().resolve( item.info ).promise() :
		atalaia.fila.usuarios( [ item.usuario ] ).then( function ( m ) {
			return m[ item.usuario ];
		}, function () {
			return $.Deferred().resolve( null ).promise();
		} );
	dados.then( function ( info ) {
		var grupos = ( info && info.groups ) || [],
			achados = lista.filter( function ( g ) {
				return grupos.indexOf( g ) !== -1;
			} ),
			$dlg;

		if ( !achados.length ) {
			fn();
			return;
		}
		$dlg = atalaia.dialogo( {
			title: atalaia.msg( 'acoes-confirmar-reversao-titulo' ),
			width: 440,
			content: $( '<p class="atalaia-confirmar-reversao"></p>' ).text( atalaia.msg( 'acoes-confirmar-reversao',
				item.usuario, achados.map( nomeGrupo ).join( atalaia.msg( 'grupo-ou' ) ) ) ),
			buttons: [
				{ text: atalaia.msg( 'acoes-confirmar-reverter' ), 'class': 'ui-priority-primary ui-button-red', click: function () {
					atalaia.fechar( $dlg );
					fn();
				} },
				{ text: atalaia.msg( 'core-cancelar' ), click: function () {
					atalaia.fechar( $dlg );
				} }
			]
		} );
	} );
}

/* ---------------- Sugestão de proteção ---------------- */

/** É uma edição que reverteu outra (pelas etiquetas do MediaWiki)? */
function ehReversao( r ) {
	return ( r.tags || [] ).some( function ( t ) {
		return t === 'mw-rollback' || t === 'mw-undo' || t === 'mw-manual-revert';
	} );
}

/**
 * Reversões no histórico da página nas últimas `horas`.
 * @param {Object[]} revs Revisões (mais nova primeiro), com timestamp e tags
 * @param {number} agora ms
 * @param {number} horas
 * @return {number}
 */
function reversoesRecentes( revs, agora, horas ) {
	var limite = agora - horas * 3600000;

	return ( revs || [] ).filter( function ( r ) {
		return Date.parse( r.timestamp ) >= limite && ehReversao( r );
	} ).length;
}

/** A página tem proteção contra edição? */
function protegida( pagina ) {
	return ( ( pagina && pagina.protection ) || [] ).some( function ( p ) {
		return p.type === 'edit' && p.level;
	} );
}

/**
 * Depois de uma reversão: se a página chegou ao limite de reversões recentes e não está
 * protegida, avisa com o atalho para o pedido de proteção (ou para proteger, se for
 * administrador). O histórico conhecido é de antes da sua reversão, que conta a mais.
 */
function sugerirProtecao( item ) {
	var c = atalaia.config.protecao || {},
		h = item.historicoPagina,
		n, admin, $msg;

	if ( !c.reversoes || !h || protegida( h.pagina ) || item.protecaoSugerida ) {
		return false;
	}
	n = reversoesRecentes( h.revs, Date.now(), c.horas || 24 ) + 1;
	if ( n < c.reversoes ) {
		return false;
	}
	item.protecaoSugerida = true;
	admin = ( mw.config.get( 'wgUserGroups' ) || [] ).indexOf( 'sysop' ) !== -1;
	$msg = $( '<div class="atalaia-sugestao-protecao"></div>' ).append(
		$( '<p></p>' ).text( atalaia.msg( 'protecao-sugerida', item.pagina, n, c.horas || 24 ) ),
		$( '<a target="_blank" rel="noopener"></a>' )
			.attr( 'href', admin ? mw.util.getUrl( item.pagina, { action: 'protect' } ) : mw.util.getUrl( c.pedidos ) )
			.text( atalaia.msg( admin ? 'protecao-proteger' : 'protecao-pedir' ) )
	);
	mw.notify( $msg, { title: atalaia.msg( 'core-nome' ), type: 'warn', autoHide: false, tag: 'atalaia-protecao' } );
	return true;
}

atalaia.protecao = {
	reversoesRecentes: reversoesRecentes,
	protegida: protegida,
	sugerir: sugerirProtecao
};

/** Reverte e, conforme o modo, avisa */
function acaoReverter( modo ) {
	return function ( item, app ) {
		function vai( motivo ) {
			app.status( item, '', atalaia.msg( 'acoes-revertendo' ) );
			reverter( item, modo, motivo ).then( function ( p ) {
				var depois = cfgAvisos().aposVandalismo;

				app.status( item, 'ok', atalaia.msg( 'acoes-revertido', p.contagem ) );
				item.revertido = true;
				sugerirProtecao( item );
				if ( p.patrulhar && item.patrulhada === false ) {
					patrulhar( item );
				}
				if ( modo !== 'vandalismo' || depois === 'nunca' ) {
					app.depois( item, 'reverter' );
				} else if ( depois === 'perguntar' || ( atalaia.ronda && atalaia.ronda.usarAvisar() ) ) {
					abrirAviso( item, app, 'vandalismo' );
				} else {
					avisarDepois( item, app, atalaia.avisos.item( 'vandalismo' ) );
				}
			}, function ( c, d ) {
				app.status( item, 'erro', atalaia.msg( 'acoes-nao-revertido', atalaia.erro( c, d ) ) );
			} );
		}

		confirmarReversao( item, function () {
			if ( modo === 'bf' ) {
				perguntar( atalaia.msg( 'acoes-bf-titulo' ), atalaia.msg( 'acoes-motivo' ), '', false, vai );
			} else {
				vai( '' );
			}
		} );
	};
}

/**
 * Reverter e avisar com um aviso escolhido (menu da barra): reverte (reversão rápida
 * nos avisos de má-fé evidente) e avisa no nível sugerido.
 */
function reverterEAvisar( item, app, aviso ) {
	app.status( item, '', atalaia.msg( 'acoes-revertendo' ) );
	reverter( item, aviso.id === 'vandalismo' ? 'vandalismo' : 'aviso', aviso.label.toLowerCase(), !!aviso.rollback ).then( function ( p ) {
		item.revertido = true;
		sugerirProtecao( item );
		if ( p.patrulhar && item.patrulhada === false ) {
			patrulhar( item );
		}
		if ( atalaia.ronda && atalaia.ronda.usarAvisar() ) {
			app.status( item, 'ok', atalaia.msg( 'acoes-revertido', p.contagem ) );
			abrirAviso( item, app, aviso.id );
			return;
		}
		avisarDepois( item, app, aviso );
	}, function ( c, d ) {
		app.status( item, 'erro', atalaia.msg( 'acoes-nao-revertido', atalaia.erro( c, d ) ) );
	} );
}

/**
 * Menu "Reverter e avisar": os avisos marcados com "reverter" no catálogo, agrupados.
 * As teclas 1–9 escolhem os nove primeiros; Esc fecha.
 * @param {jQuery} [$ancora] Botão de onde o menu abre
 */
function menuReverterAvisar( item, app, $ancora ) {
	var avisos = atalaia.catalogo.avisos.filter( function ( a ) {
			return a.reverter && ( a.ip === undefined || a.ip === !!( item.anonimo || item.temporario ) );
		} ),
		$menu = $( '<div class="atalaia-menu" role="menu"></div>' ),
		n = 0,
		pos;

	function fechar() {
		$menu.remove();
		$( document ).off( '.atalaia-menu' );
	}
	function escolher( a ) {
		fechar();
		reverterEAvisar( item, app, a );
	}

	$( '<div class="atalaia-menu-titulo"></div>' ).text( atalaia.msg( 'acoes-menu-titulo' ) ).appendTo( $menu );
	atalaia.catalogo.GRUPOS.forEach( function ( g ) {
		var doGrupo = avisos.filter( function ( a ) {
			return a.grupo === g;
		} );

		if ( !doGrupo.length ) {
			return;
		}
		$( '<div class="atalaia-menu-grupo"></div>' ).text( g ).appendTo( $menu );
		doGrupo.forEach( function ( a ) {
			var tecla = ++n <= 9 ? String( n ) : '';

			$( '<button type="button" class="atalaia-menu-item" role="menuitem"></button>' )
				.attr( { 'data-tecla': tecla, title: a.title || '' } )
				.append( $( '<span></span>' ).text( a.label ), tecla ? $( '<kbd></kbd>' ).text( tecla ) : null )
				.on( 'click', function () {
					escolher( a );
				} ).appendTo( $menu );
		} );
	} );

	$menu.appendTo( app.$root || document.body );
	if ( $ancora && $ancora.length && $ancora[ 0 ].getBoundingClientRect ) {
		pos = $ancora[ 0 ].getBoundingClientRect();
		$menu.css( { top: pos.bottom + 6, left: Math.max( 8, Math.min( pos.left, window.innerWidth - 300 ) ) } );
	}
	setTimeout( function () {
		$( document ).on( 'mousedown.atalaia-menu', function ( e ) {
			if ( !$.contains( $menu[ 0 ], e.target ) ) {
				fechar();
			}
		} ).on( 'keydown.atalaia-menu', function ( e ) {
			var $b;

			if ( e.key === 'Escape' ) {
				e.preventDefault();
				e.stopImmediatePropagation();
				fechar();
				return;
			}
			$b = $menu.find( '[data-tecla="' + e.key + '"]' );
			if ( $b.length ) {
				e.preventDefault();
				e.stopImmediatePropagation();
				$b.trigger( 'click' );
			}
		} );
	}, 0 );
	$menu.find( '.atalaia-menu-item' ).first().trigger( 'focus' );
	return $menu;
}

/**
 * Boa edição (patrulha positiva): marca como patrulhada, agradece e, se a opção
 * estiver ligada, dá boas-vindas a contas novas sem discussão. Depois, a próxima.
 */
function aprovar( item, app ) {
	var cfg = atalaia.config.aprovar,
		passos = [];

	if ( atalaia.can( 'patrol' ) && item.patrulhada !== true ) {
		passos.push( patrulhar( item ) );
	}
	if ( cfg.agradecer && !item.anonimo && !item.temporario && item.usuario !== mw.config.get( 'wgUserName' ) ) {
		passos.push( agradecer( item ).then( null, function () {
			return $.Deferred().resolve().promise(); // agradecimento repetido etc.: segue
		} ) );
	}
	if ( cfg.boasVindas && !item.anonimo ) {
		passos.push( discussao( item.usuario ).then( function ( disc ) {
			return disc.existe ? null : boasVindas( item.usuario );
		} ) );
	}
	app.status( item, '', atalaia.msg( 'acoes-aprovando' ) );
	$.when.apply( $, passos ).then( function () {
		app.status( item, 'ok', atalaia.msg( 'acoes-aprovada' ) );
		app.depois( item, 'aprovar' );
	}, function ( c, d ) {
		app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
	} );
}

/* ================================================================== *
 * Eliminação rápida (WP:ER)
 * ================================================================== */

var MARCAS_ELIMINACAO = /\{\{\s*(?:subst:)?\s*(?:ER|ESR(?:-[^|}]*)?|Apagar\d?|Página para eliminar|Eliminação rápida)\s*[|}]/i;

/**
 * Regras de ER que valem para a página (como no Ronda): só as do domínio; num
 * redirecionamento, só R1 e R2; numa discussão, também D1 e D2.
 * @param {Object} pagina { ns, redirecionamento }
 */
function regrasER( pagina ) {
	if ( atalaia.catalogo.erProibidos.indexOf( pagina.ns ) !== -1 ) {
		return [];
	}
	return atalaia.catalogo.er.filter( function ( r ) {
		if ( pagina.redirecionamento ) {
			return !!r.redirect;
		}
		if ( r.redirect ) {
			return false;
		}
		if ( r.talk ) {
			return pagina.ns % 2 === 1;
		}
		return !r.ns || r.ns.indexOf( pagina.ns ) !== -1;
	} );
}

/** Texto seguro dentro de um parâmetro de predefinição */
function parametroSeguro( texto ) {
	return String( texto || '' ).replace( /\}\}/g, '}<nowiki/>}' ).replace( /\|/g, '{{!}}' );
}

/** {{ER|regra|3=observação|2=~~~~}}, em <noinclude> nas predefinições */
function marcaER( regra, obs, ns ) {
	var codigo = '{{ER|' + regra + ( obs && obs.trim() ? '|3=' + parametroSeguro( obs.trim() ) : '' ) + '|2=' + ASSINATURA + '}}';

	return ns === 10 ? '<noinclude>' + codigo + '</noinclude>' : codigo + '\n';
}

/** O texto já tem marca de eliminação (ER, ESR ou consenso)? */
function temEliminacao( texto ) {
	return MARCAS_ELIMINACAO.test( texto || '' );
}

/**
 * Criador da página, se puder ser avisado (os critérios do Ronda e do FastButtons):
 * não é você, a página não veio de uma moção e não é um IP que a criou há mais de 24 h.
 */
function criadorAvisavel( revs, eu, agora ) {
	var primeira = revs[ 0 ],
		criador = primeira && primeira.user;

	if ( !criador || criador === eu ||
		( revs.length === 1 && /moveu \[\[.+?\]\] para \[\[.+?\]\]/.test( primeira.comment || '' ) ) ||
		( atalaia.ehIP( criador ) && Date.parse( primeira.timestamp ) + DIA < agora ) ) {
		return null;
	}
	return criador;
}

atalaia.er = { regras: regrasER, marca: marcaER, temEliminacao: temEliminacao, criador: criadorAvisavel };

/**
 * Propõe a eliminação rápida: marca a página (se ela ainda não tem outra marca de
 * eliminação), avisa o criador e marca como patrulhada.
 * @param {Object} item
 * @param {Object} o { regra: item de atalaia.catalogo.er, obs, aviso: 'Aviso-ER' | 'Aviso-ER-novato' | '' }
 * @return {jQuery.Promise} resolve com { criador: nome avisado ou null }
 */
function proporER( item, o ) {
	return $.when(
		atalaia.api.get( { action: 'query', titles: item.pagina, prop: 'revisions', rvprop: 'content', rvslots: 'main' } ),
		atalaia.api.get( { action: 'query', titles: item.pagina, prop: 'revisions', rvprop: 'user|timestamp|comment', rvlimit: 2, rvdir: 'newer' } )
	).then( function ( a, b ) {
		var pc = ( ( a[ 0 ] || a ).query.pages || [] )[ 0 ] || {},
			ph = ( ( b[ 0 ] || b ).query.pages || [] )[ 0 ] || {},
			texto = pc.revisions ? pc.revisions[ 0 ].slots.main.content : '',
			criador = criadorAvisavel( ph.revisions || [], mw.config.get( 'wgUserName' ), Date.now() );

		if ( pc.missing ) {
			return $.Deferred().reject( 'atalaia-er', { error: { info: atalaia.msg( 'acoes-er-nao-existe' ) } } ).promise();
		}
		if ( temEliminacao( texto ) ) {
			return $.Deferred().reject( 'atalaia-er', { error: { info: atalaia.msg( 'acoes-er-ja-marcada' ) } } ).promise();
		}
		return atalaia.post( {
			action: 'edit',
			title: item.pagina,
			prependtext: marcaER( o.regra.rule, o.obs, item.ns ),
			summary: 'Eliminação rápida: proposta pela regra [[WP:' + o.regra.rule + '|' + o.regra.rule + ']]',
			nocreate: true,
			watchlist: atalaia.config.watchlist
		} ).then( function ( r ) {
			feito( { tipo: 'er', titulo: item.pagina, usuario: criador || item.usuario, revid: novaRevisao( r ), detalhe: o.regra.rule } );
			if ( !o.aviso || o.regra.noWarn || !criador ) {
				return { criador: null };
			}
			return atalaia.post( {
				action: 'edit',
				title: atalaia.discussao( criador ),
				appendtext: '\n\n{{subst:' + o.aviso + '|' + item.pagina + '|' + o.regra.rule +
					( o.obs && o.obs.trim() ? '|3=' + parametroSeguro( o.obs.trim() ) : '' ) + '}} ' + ASSINATURA,
				summary: 'Aviso sobre eliminação rápida de [[' + item.pagina + ']]',
				watchlist: atalaia.config.watchlist
			} ).then( function ( r2 ) {
				feito( { tipo: 'aviso', titulo: atalaia.discussao( criador ), usuario: criador, revid: novaRevisao( r2 ),
					detalhe: atalaia.msg( 'acoes-er-aviso', o.regra.rule ) } );
				return { criador: criador };
			} );
		} );
	} );
}

atalaia.operacoes.proporER = proporER;

/** Diálogo "Propor eliminação rápida": só as regras que valem para o domínio da página */
function dialogoER( item, app ) {
	var pagina = ( item.historicoPagina && item.historicoPagina.pagina ) || {},
		regras = regrasER( { ns: item.ns, redirecionamento: !!pagina.redirect } ),
		$regra = $( '<select class="atalaia-campo"></select>' ),
		$obs = $( '<input type="text" class="atalaia-campo">' ).attr( 'placeholder', atalaia.msg( 'acoes-er-obs-dica' ) ),
		$aviso = $( '<select class="atalaia-campo"></select>' ).append(
			$( '<option value="Aviso-ER"></option>' ).text( atalaia.msg( 'acoes-er-aviso-padrao' ) ),
			$( '<option value="Aviso-ER-novato"></option>' ).text( atalaia.msg( 'acoes-er-aviso-novato' ) ),
			$( '<option value=""></option>' ).text( atalaia.msg( 'acoes-er-sem-aviso' ) )
		),
		$dica = $( '<p class="atalaia-dica"></p>' ),
		$dlg;

	if ( !regras.length ) {
		app.status( item, 'aviso', atalaia.msg( 'acoes-er-sem-regras' ) );
		return null;
	}
	regras.forEach( function ( r ) {
		$( '<option></option>' ).val( r.rule ).text( r.rule + ' — ' + r.title ).appendTo( $regra );
	} );
	// Contas novas: o aviso para novatos vem marcado
	if ( item.anonimo || item.temporario || ( item.info && item.info.editcount <= atalaia.config.fila.novato ) ) {
		$aviso.val( 'Aviso-ER-novato' );
	}

	function regra() {
		var id = $regra.val();

		return regras.filter( function ( r ) {
			return r.rule === id;
		} )[ 0 ];
	}
	function atualizar() {
		var r = regra();

		$aviso.prop( 'disabled', !!r.noWarn );
		$dica.text( r.noWarn ? atalaia.msg( 'acoes-er-regra-sem-aviso', r.rule ) : '' );
	}
	function enviar() {
		var r = regra();

		atalaia.fechar( $dlg );
		app.status( item, '', atalaia.msg( 'acoes-er-propondo', r.rule ) );
		proporER( item, { regra: r, obs: $obs.val(), aviso: r.noWarn ? '' : $aviso.val() } ).then( function ( res ) {
			if ( atalaia.can( 'patrol' ) && item.patrulhada === false ) {
				patrulhar( item );
			}
			app.status( item, 'ok', res.criador ? atalaia.msg( 'acoes-er-proposta-avisado', r.rule, res.criador ) :
				atalaia.msg( 'acoes-er-proposta', r.rule ) );
			app.depois( item, 'eliminar' );
		}, function ( c, d ) {
			app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
		} );
	}

	$regra.on( 'change', atualizar );
	$dlg = atalaia.dialogo( {
		title: atalaia.msg( 'acoes-er-titulo', item.pagina ),
		width: 560,
		content: [
			linha( atalaia.msg( 'acoes-er-regra' ), $regra ),
			linha( atalaia.msg( 'acoes-er-obs' ), $obs ),
			linha( atalaia.msg( 'acoes-er-aviso-criador' ), $aviso ),
			$dica,
			$( '<p class="atalaia-dica"></p>' ).append(
				$( '<a target="_blank" rel="noopener"></a>' )
					.attr( 'href', 'https://copyvios.toolforge.org/?lang=pt&project=wikipedia&action=search&use_engine=1&use_links=1&title=' +
						encodeURIComponent( item.pagina ) )
					.text( atalaia.msg( 'acoes-er-vda' ) ),
				document.createTextNode( ' ' + atalaia.msg( 'acoes-er-vda-dica' ) )
			)
		],
		buttons: [
			{ text: atalaia.msg( 'acoes-er-propor' ), 'class': 'ui-priority-primary ui-button-red', click: enviar },
			{ text: atalaia.msg( 'core-cancelar' ), click: function () {
				atalaia.fechar( $dlg );
			} }
		]
	} );
	atualizar();
	return $dlg;
}

/* ================================================================== *
 * Ações da barra
 * ================================================================== */

function deOutro( item ) {
	return !!item && !!item.usuario && item.usuario !== mw.config.get( 'wgUserName' );
}

function abrir( titulo, params ) {
	window.open( mw.util.getUrl( titulo, params ), '_blank', 'noopener' );
}

atalaia.registrarAcao( {
	id: 'reverter-vandalismo',
	grupo: 'reverter',
	label: atalaia.msg( 'acao-reverter-vandalismo' ),
	title: atalaia.msg( 'acao-reverter-vandalismo-dica' ),
	icon: 'vandalismo',
	tipo: 'perigo',
	disponivel: function ( item ) {
		return deOutro( item ) && !item.novo && atalaia.can( 'edit' );
	},
	executar: acaoReverter( 'vandalismo' )
} );

atalaia.registrarAcao( {
	id: 'reverter-avisar',
	grupo: 'reverter',
	label: atalaia.msg( 'acao-reverter-avisar' ),
	title: atalaia.msg( 'acao-reverter-avisar-dica' ),
	icon: 'reverter-avisar',
	tipo: 'perigo',
	menu: true,
	disponivel: function ( item ) {
		return deOutro( item ) && !item.novo && atalaia.can( 'edit' );
	},
	executar: function ( item, app, $botao ) {
		confirmarReversao( item, function () {
			menuReverterAvisar( item, app, $botao );
		} );
	}
} );

atalaia.registrarAcao( {
	id: 'reverter',
	grupo: 'reverter',
	label: atalaia.msg( 'acao-reverter' ),
	title: atalaia.msg( 'acao-reverter-dica' ),
	icon: 'reverter',
	tipo: 'perigo',
	disponivel: function ( item ) {
		return deOutro( item ) && !item.novo && atalaia.can( 'edit' );
	},
	executar: acaoReverter( 'normal' )
} );

atalaia.registrarAcao( {
	id: 'reverter-bf',
	grupo: 'reverter',
	label: atalaia.msg( 'acao-reverter-bf' ),
	title: atalaia.msg( 'acao-reverter-bf-dica' ),
	icon: 'boafe',
	tipo: 'aviso',
	disponivel: function ( item ) {
		return deOutro( item ) && !item.novo && atalaia.can( 'edit' );
	},
	executar: acaoReverter( 'bf' )
} );

atalaia.registrarAcao( {
	id: 'avisar',
	grupo: 'usuario',
	label: atalaia.msg( 'acao-avisar' ),
	title: atalaia.msg( 'acao-avisar-dica' ),
	icon: 'avisar',
	tipo: 'aviso',
	disponivel: function ( item ) {
		return deOutro( item ) && atalaia.can( 'edit' );
	},
	executar: function ( item, app ) {
		abrirAviso( item, app );
	}
} );

atalaia.registrarAcao( {
	id: 'notificar',
	grupo: 'usuario',
	label: atalaia.msg( 'acao-notificar' ),
	title: atalaia.msg( 'acao-notificar-dica' ),
	icon: 'notificar',
	tipo: 'aviso',
	disponivel: function ( item ) {
		return deOutro( item ) && atalaia.can( 'edit' );
	},
	executar: dialogoNotificar
} );

atalaia.registrarAcao( {
	id: 'bloquear',
	grupo: 'usuario',
	label: atalaia.msg( 'acao-bloquear' ),
	title: atalaia.msg( 'acao-bloquear-dica' ),
	icon: 'bloquear',
	tipo: 'perigo',
	disponivel: function ( item ) {
		return deOutro( item ) && atalaia.can( 'block' );
	},
	executar: function ( item, app ) {
		abrirBloqueio( item, app, atalaia.avisos.item( 'vandalismo' ) );
	}
} );

atalaia.registrarAcao( {
	id: 'aprovar',
	grupo: 'pagina',
	label: atalaia.msg( 'acao-aprovar' ),
	title: atalaia.msg( 'acao-aprovar-dica' ),
	icon: 'aprovar',
	tipo: 'bom',
	disponivel: function ( item ) {
		return deOutro( item ) && ( atalaia.can( 'patrol' ) || !item.anonimo );
	},
	executar: aprovar
} );

atalaia.registrarAcao( {
	id: 'eliminar-rapida',
	grupo: 'pagina',
	label: atalaia.msg( 'acao-eliminar-rapida' ),
	title: atalaia.msg( 'acao-eliminar-rapida-dica' ),
	icon: 'eliminacao',
	tipo: 'perigo',
	disponivel: function ( item ) {
		return !!item && !item.apagada && atalaia.can( 'edit' ) &&
			atalaia.catalogo.erProibidos.indexOf( item.ns ) === -1 &&
			regrasER( { ns: item.ns, redirecionamento: !!( item.historicoPagina && item.historicoPagina.pagina && item.historicoPagina.pagina.redirect ) } ).length > 0;
	},
	executar: dialogoER
} );

atalaia.registrarAcao( {
	id: 'patrulhar',
	grupo: 'pagina',
	label: atalaia.msg( 'acao-patrulhar' ),
	title: atalaia.msg( 'acao-patrulhar-dica' ),
	icon: 'patrulhar',
	disponivel: function ( item ) {
		return !!item && atalaia.can( 'patrol' ) && item.patrulhada === false;
	},
	executar: function ( item, app ) {
		patrulhar( item ).then( function () {
			app.status( item, 'ok', atalaia.msg( 'acoes-patrulhada' ) );
			app.depois( item, 'patrulhar' );
		}, function ( c, d ) {
			app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
		} );
	}
} );

atalaia.registrarAcao( {
	id: 'agradecer',
	grupo: 'pagina',
	label: atalaia.msg( 'acao-agradecer' ),
	title: atalaia.msg( 'acao-agradecer-dica' ),
	icon: 'agradecer',
	disponivel: function ( item ) {
		return deOutro( item ) && !item.anonimo && !item.temporario;
	},
	executar: function ( item, app ) {
		agradecer( item ).then( function () {
			app.status( item, 'ok', atalaia.msg( 'acoes-agradecido', item.usuario ) );
		}, function ( c, d ) {
			app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
		} );
	}
} );

atalaia.registrarAcao( {
	id: 'boas-vindas',
	grupo: 'pagina',
	label: atalaia.msg( 'acao-boas-vindas' ),
	title: atalaia.msg( 'acao-boas-vindas-dica' ),
	icon: 'boas-vindas',
	disponivel: function ( item ) {
		return deOutro( item ) && atalaia.can( 'edit' );
	},
	executar: function ( item, app ) {
		discussao( item.usuario ).then( function ( disc ) {
			if ( disc.existe ) {
				app.status( item, 'aviso', atalaia.msg( 'acoes-ja-tem-discussao' ) );
				return;
			}
			return boasVindas( item.usuario ).then( function () {
				app.status( item, 'ok', atalaia.msg( 'acoes-boas-vindas-dadas', item.usuario ) );
			} );
		} ).then( null, function ( c, d ) {
			app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
		} );
	}
} );

atalaia.registrarAcao( {
	id: 'ignorar',
	grupo: 'usuario',
	label: atalaia.msg( 'acao-ignorar' ),
	title: atalaia.msg( 'acao-ignorar-dica' ),
	icon: 'ignorar',
	disponivel: deOutro,
	executar: function ( item, app ) {
		app.ignorar( item.usuario );
	}
} );

atalaia.registrarAcao( {
	id: 'anterior',
	grupo: 'navegar',
	label: atalaia.msg( 'acao-anterior' ),
	icon: 'anterior',
	tipo: 'navegar',
	executar: function ( item, app ) {
		app.anterior();
	}
} );

atalaia.registrarAcao( {
	id: 'proxima',
	grupo: 'navegar',
	label: atalaia.msg( 'acao-proxima' ),
	icon: 'proxima',
	tipo: 'navegar',
	executar: function ( item, app ) {
		app.proxima();
	}
} );

atalaia.registrarAcao( {
	id: 'pagina',
	grupo: 'links',
	label: atalaia.msg( 'acao-pagina' ),
	icon: 'pagina',
	tipo: 'navegar',
	executar: function ( item ) {
		abrir( item.pagina );
	}
} );

atalaia.registrarAcao( {
	id: 'historico',
	grupo: 'links',
	label: atalaia.msg( 'acao-historico' ),
	icon: 'historico',
	tipo: 'navegar',
	executar: function ( item ) {
		abrir( item.pagina, { action: 'history' } );
	}
} );

atalaia.registrarAcao( {
	id: 'contribuicoes',
	grupo: 'links',
	label: atalaia.msg( 'acao-contribuicoes' ),
	icon: 'contribuicoes',
	tipo: 'navegar',
	disponivel: function ( item ) {
		return !!item && !!item.usuario;
	},
	executar: function ( item ) {
		abrir( 'Special:Contributions/' + item.usuario );
	}
} );

// Só por atalho (e pelo botão do topo): não entra na barra
atalaia.registrarAcao( {
	id: 'pausar',
	grupo: 'navegar',
	label: atalaia.msg( 'acao-pausar' ),
	icon: 'pausar',
	tipo: 'navegar',
	somenteAtalho: true,
	executar: function ( item, app ) {
		app.pausar();
	}
} );

atalaia.dialogos = {
	aviso: dialogoAviso,
	notificar: dialogoNotificar,
	perguntar: perguntar,
	confirmar: confirmar,
	bloqueio: dialogoBloqueio,
	er: dialogoER,
	sugerirBloqueio: sugerirBloqueio,
	menuReverterAvisar: menuReverterAvisar
};
atalaia.reverterEAvisar = reverterEAvisar;
atalaia.confirmarReversao = confirmarReversao;

}( window.atalaia ) );
