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
 * Parâmetros de list=recentchanges para a configuração da fila.
 * @param {Object} cfg atalaia.config.fila
 * @param {Object} opts { patrol: boolean, eu: string, desde: timestamp|null, ores: boolean }
 */
function parametros( cfg, opts ) {
	var show = [],
		p = {
			action: 'query',
			list: 'recentchanges',
			rcprop: 'title|ids|sizes|flags|user|timestamp|comment|parsedcomment|tags' +
				( opts.ores !== false ? '|oresscores' : '' ) + ( opts.patrol ? '|patrolled' : '' ),
			rctype: cfg.novas ? 'edit|new' : 'edit',
			rclimit: Math.max( 1, Math.min( 500, Number( cfg.limite ) || 100 ) ),
			rcdir: 'older'
		},
		dominios = [].concat( cfg.dominios === undefined ? [] : cfg.dominios )
			.join( '|' ).split( '|' ).filter( function ( d ) {
				return String( d ).trim() !== '';
			} );

	if ( dominios.length ) {
		p.rcnamespace = dominios.join( '|' );
	}
	if ( !cfg.robos ) {
		show.push( '!bot' );
	}
	if ( cfg.naoPatrulhadas && opts.patrol ) {
		show.push( '!patrolled' );
	}
	if ( cfg.usuarios === 'anonimos' ) {
		show.push( 'anon' );
	} else if ( cfg.usuarios === 'registrados' ) {
		show.push( '!anon' );
	}
	if ( show.length ) {
		p.rcshow = show.join( '|' );
	}
	if ( !cfg.proprias && opts.eu ) {
		p.rcexcludeuser = opts.eu;
	}
	if ( opts.desde ) {
		p.rcend = opts.desde;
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
		rcids: [ rc.rcid ]
	};
}

function pct( p ) {
	return Math.round( p * 100 );
}

/**
 * Pontuação de uma edição (maior = mais suspeita) e os motivos, para mostrar.
 * @param {Object} item
 * @param {Object|null} info { editcount, registration, groups } da conta, se conhecida
 * @param {Object} pesos atalaia.config.pontuacao
 * @param {number} [nivel] Maior nível de aviso já recebido (0 = nenhum)
 * @param {number} [novato] Limite de edições de uma conta novata
 * @return {Object} { pontos, motivos: [ texto ] }
 */
function pontuar( item, info, pesos, nivel, novato ) {
	var p = 0,
		motivos = [],
		etq = pesos.etiquetas || {};

	if ( item.ores.dano !== null ) {
		p += item.ores.dano * pesos.dano;
		if ( item.ores.dano >= 0.5 ) {
			motivos.push( atalaia.msg( 'fila-motivo-dano', pct( item.ores.dano ) ) );
		}
	}
	if ( item.ores.boaFe !== null ) {
		p += ( 1 - item.ores.boaFe ) * pesos.maFe;
		if ( item.ores.boaFe < 0.5 ) {
			motivos.push( atalaia.msg( 'fila-motivo-ma-fe', pct( 1 - item.ores.boaFe ) ) );
		}
	}
	if ( item.anonimo ) {
		p += pesos.anonimo;
		motivos.push( atalaia.msg( 'fila-motivo-ip' ) );
	} else if ( item.temporario ) {
		p += pesos.temporario;
		motivos.push( atalaia.msg( 'fila-motivo-temporario' ) );
	} else if ( info && typeof info.editcount === 'number' && info.editcount <= ( novato === undefined ? 50 : novato ) ) {
		p += pesos.novato;
		motivos.push( atalaia.msg( 'fila-motivo-novato', info.editcount ) );
	}
	if ( nivel > 0 ) {
		p += nivel * pesos.aviso;
		motivos.push( atalaia.msg( 'fila-motivo-avisado', nivel ) );
	}
	if ( item.delta <= -500 ) {
		p += pesos.remocao;
		motivos.push( atalaia.msg( 'fila-motivo-remocao', -item.delta ) );
	}
	if ( item.novo ) {
		p += pesos.nova;
	}
	item.etiquetas.forEach( function ( t ) {
		if ( typeof etq[ t ] === 'number' ) {
			p += etq[ t ];
			if ( etq[ t ] >= 10 ) {
				motivos.push( atalaia.msg( 'fila-motivo-etiqueta', t ) );
			}
		}
	} );

	return { pontos: Math.max( 0, Math.round( p ) ), motivos: motivos };
}

/**
 * A edição entra na fila? (filtros que a API não faz sozinha)
 * @param {Object} item
 * @param {Object|null} info
 * @param {Object} cfg atalaia.config.fila
 * @param {Object} opts { eu, listaBranca: [] }
 */
function passa( item, info, cfg, opts ) {
	if ( !item.revid || item.oculto ) {
		return false;
	}
	if ( !cfg.proprias && item.usuario === opts.eu ) {
		return false;
	}
	if ( !cfg.robos && item.robo ) {
		return false;
	}
	if ( ( opts.listaBranca || [] ).indexOf( item.usuario ) !== -1 ) {
		return false;
	}
	if ( cfg.usuarios === 'novatos' && !item.anonimo && !item.temporario ) {
		return !!info && typeof info.editcount === 'number' && info.editcount <= cfg.novato;
	}
	return true;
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
		motivos: ( b.motivos || [] ).concat( ( a.motivos || [] ).filter( function ( m ) {
			return ( b.motivos || [] ).indexOf( m ) === -1;
		} ) )
	} );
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
	this.vistos = {};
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
		if ( ( n.pontos || 0 ) >= self.opts.minimo ) {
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

Fila.prototype.ordenar = function () {
	var porTempo = this.opts.ordem === 'tempo';

	this.itens.sort( function ( a, b ) {
		var t = String( b.horario ).localeCompare( String( a.horario ) ) || b.revid - a.revid;

		return porTempo ? t : ( b.pontos || 0 ) - ( a.pontos || 0 ) || t;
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
 * Consulta periódica às mudanças recentes.
 * @param {Function} aoChegar function ( itens normalizados, com .info )
 * @param {Object} [opts] { erro: function ( mensagem ) }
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
		espera = Math.max( 3, Number( atalaia.config.fila.intervalo ) || 8 ) * 1000 *
			( this.falhas ? Math.min( Math.pow( 2, this.falhas ), 8 ) : 1 );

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
		cfg = atalaia.config.fila,
		params = parametros( cfg, {
			patrol: atalaia.can( 'patrol' ),
			eu: mw.config.get( 'wgUserName' ),
			desde: this.desde,
			ores: this.ores
		} );

	return atalaia.api.get( params ).then( function ( d ) {
		var lista = ( d.query && d.query.recentchanges ) || [],
			itens = [];

		lista.forEach( function ( rc ) {
			if ( !self.rcids[ rc.rcid ] ) {
				self.rcids[ rc.rcid ] = true;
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
	pontuar: pontuar,
	passa: passa,
	juntar: function ( a, b ) {
		return corrigirOres( juntar( a, b ) );
	},
	Fila: Fila,
	Consulta: Consulta,
	usuarios: usuarios,
	cacheUsuarios: cacheUsuarios
};

}( window.atalaia ) );
