/**
 * Ambiente de teste: jsdom + jQuery + jQuery UI + um `mw` simulado, com os arquivos
 * de src/ carregados como o carregador faria. Nada sai para a rede: as leituras vão
 * para `responder( params )` e toda escrita (postWithToken) fica em `calls`.
 *
 *   const amb = criar( {
 *     pagina: 'Especial:Página_em_branco/Atalaia',   // monta a tela (atalaia.iniciar)
 *     rights: [ 'edit', 'rollback', 'patrol' ],
 *     responder: ( params ) => dados | undefined,
 *     rc: [ … ],            // list=recentchanges devolvido na consulta
 *     ronda: objeto | true  // um Ronda falso (objeto) ou o verdadeiro (true: lê RONDA_SRC)
 *   } );
 *   amb.A (window.atalaia), amb.$, amb.calls, amb.esperar( ms ), amb.fechar()
 */
'use strict';

const fs = require( 'fs' );
const path = require( 'path' );
const { JSDOM, VirtualConsole } = require( 'jsdom' );
const ARQUIVOS = require( '../ferramentas/arquivos.js' );

const SRC = path.join( __dirname, '..', 'src' );
// Código do Ronda para os testes de integração: variável RONDA_SRC ou ../ronda/src ao lado deste repositório
const RONDA_SRC = process.env.RONDA_SRC || path.join( __dirname, '..', '..', 'ronda', 'src' );
const RONDA_ARQUIVOS = [ 'Ronda-mensagens.js', 'Ronda-core.js', 'Ronda-catalogo.js', 'Ronda-patrulha.js', 'Ronda-paginas.js', 'Ronda-admin.js' ];

/** O código do Ronda está disponível e tem a API de integração (0.15.0 ou mais novo) */
function temRonda() {
	return RONDA_ARQUIVOS.every( ( f ) => fs.existsSync( path.join( RONDA_SRC, f ) ) ) &&
		/ronda\.mountToolbar\s*=/.test( fs.readFileSync( path.join( RONDA_SRC, 'Ronda-core.js' ), 'utf8' ) );
}

function silencioso() {
	const vc = new VirtualConsole();

	[ 'log', 'warn', 'error' ].forEach( ( nivel ) => {
		vc.on( nivel, ( ...args ) => {
			if ( process.env.DEBUG || ( nivel === 'error' && !/^\[(Atalaia|Ronda)\]/.test( String( args[ 0 ] ) ) ) ) {
				console[ nivel ]( ...args );
			}
		} );
	} );
	vc.on( 'jsdomError', ( e ) => {
		if ( !/navigation \(except hash changes\)|Not implemented/.test( e.message ) ) {
			console.error( e );
		}
	} );
	return vc;
}

/** Uma entrada de list=recentchanges */
function rc( o ) {
	return Object.assign( {
		type: 'edit', ns: 0, title: 'Brasil', rcid: 1, revid: 101, old_revid: 100, user: '200.1.2.3', anon: true,
		oldlen: 1000, newlen: 900, timestamp: '2026-12-01T12:00:00Z', comment: '', parsedcomment: '', tags: [],
		unpatrolled: true, oresscores: { damaging: { true: 0.9, false: 0.1 }, goodfaith: { true: 0.2, false: 0.8 } }
	}, o );
}

const abertos = [];

// Fecha os ambientes no fim de cada arquivo de teste (senão os timers do jsdom seguram o processo)
require( 'node:test' ).after( () => {
	abertos.forEach( ( a ) => a.fechar() );
} );

function criar( opts ) {
	opts = opts || {};
	const pagina = opts.pagina || 'Teste';
	const naApp = /^Especial:Página_em_branco\//.test( pagina );
	const dom = new JSDOM( '<!doctype html><html><body><h1 id="firstHeading">' + pagina + '</h1>' +
		'<div id="bodyContent"><div id="contentSub"></div><div id="mw-content-text"><p>Esta página foi intencionalmente deixada em branco.</p></div></div>' +
		'<div id="p-tb"><ul></ul></div></body></html>', {
		runScripts: 'outside-only', pretendToBeVisual: true,
		url: 'https://pt.wikipedia.org/wiki/' + encodeURIComponent( pagina ),
		virtualConsole: silencioso()
	} );
	const w = dom.window;
	const calls = [];
	const consultas = [];
	const notificacoes = [];
	const abertas = [];
	const user = opts.user || 'Eu';
	const rights = opts.rights || [ 'edit', 'patrol', 'rollback' ];
	const opcoes = Object.assign( {}, opts.options || {} );
	const salvas = [];
	const hooks = {};
	const config = Object.assign( {
		wgFormattedNamespaces: { '-1': 'Especial', 0: '', 1: 'Discussão', 2: 'Usuário(a)', 3: 'Usuário(a) Discussão', 4: 'Wikipédia', 10: 'Predefinição' },
		wgUserName: user, wgContentLanguage: 'pt', wgSiteName: 'Wikipédia', wgScript: '/w/index.php',
		wgNamespaceNumber: naApp ? -1 : 0, wgPageName: pagina, wgTitle: naApp ? pagina.replace( /^Especial:/, '' ).replace( /_/g, ' ' ) : pagina,
		wgCanonicalSpecialPageName: naApp ? 'Blankpage' : false, wgAction: 'view', wgArticleId: naApp ? 0 : 1,
		wgIsProbablyEditable: !naApp, wgCurRevisionId: 10, wgRevisionId: 10, wgUserGroups: [ '*', 'user' ], skin: 'vector-2022'
	}, opts.config || {} );

	w.eval( fs.readFileSync( require.resolve( 'jquery/dist/jquery.js' ), 'utf8' ) );
	w.eval( fs.readFileSync( require.resolve( 'jquery-ui/dist/jquery-ui.js' ), 'utf8' ) );
	const $ = w.jQuery;
	const D = ( v ) => $.Deferred().resolve( v ).promise();
	const R = ( code, data ) => $.Deferred().reject( code, data || { error: { code: code, info: code } } ).promise();

	/**
	 * Histórico de uma página: o de opts.historicos ou, se não houver, o que as
	 * mudanças recentes simuladas dizem (a edição mais nova da página, por cima da
	 * versão anterior de outra pessoa). Sem nada, o padrão de "Brasil".
	 */
	function historico( titulo ) {
		const lista = Array.isArray( opts.rc ) ? opts.rc.filter( ( r ) => r.title === titulo ) : [];
		let ultima;

		if ( ( opts.historicos || {} )[ titulo ] ) {
			return opts.historicos[ titulo ];
		}
		if ( !lista.length ) {
			return [ { revid: 101, user: '200.1.2.3' }, { revid: 100, user: 'Fulano' } ];
		}
		ultima = lista.reduce( ( a, b ) => ( b.revid > a.revid ? b : a ) );
		return ultima.type === 'new' || !ultima.old_revid ?
			[ { revid: ultima.revid, user: ultima.user, size: ultima.newlen } ] :
			[ { revid: ultima.revid, user: ultima.user, size: ultima.newlen }, { revid: ultima.old_revid, user: 'Fulano', size: ultima.oldlen } ];
	}

	function responder( params ) {
		const r = opts.responder ? opts.responder( params ) : undefined;

		if ( r !== undefined ) {
			return r;
		}
		if ( params.list === 'recentchanges' ) {
			const lista = typeof opts.rc === 'function' ? opts.rc( params ) : ( opts.rc || [] );

			return { query: { recentchanges: lista } };
		}
		if ( /blocks/.test( params.list || '' ) ) {
			const pf = ( opts.perfis || {} )[ params.bkusers ] || {};

			return { query: {
				blocks: pf.blocks || [], logevents: pf.logevents || [], usercontribs: pf.usercontribs || [],
				users: /users/.test( params.list ) ? [ Object.assign( { name: params.ususers, editcount: 5, registration: '2026-11-30T00:00:00Z', groups: [ '*', 'user' ] },
					( opts.usuarios || {} )[ params.ususers ] || {} ) ] : undefined
			} };
		}
		if ( params.meta === 'globaluserinfo' ) {
			const g = ( ( opts.perfis || {} )[ params.guiuser ] || {} ).global;

			return { query: { globaluserinfo: g || { missing: true } } };
		}
		if ( params.list === 'globalblocks' ) {
			return { query: { globalblocks: ( ( opts.perfis || {} )[ params.bgtargets || params.bgip ] || {} ).globalblocks || [] } };
		}
		if ( params.list === 'abuselog' ) {
			return { query: { abuselog: ( ( opts.perfis || {} )[ params.afluser ] || {} ).abuselog || [] } };
		}
		if ( params.list === 'users' ) {
			return { query: { users: String( params.ususers ).split( '|' ).map( ( n ) => Object.assign( { name: n, editcount: 5, registration: '2026-11-30T00:00:00Z', groups: [ '*', 'user' ] },
				( opts.usuarios || {} )[ n ] || {} ) ) } };
		}
		if ( params.action === 'compare' ) {
			return { compare: { body: '<tr><td class="diff-marker">−</td><td class="diff-deletedline"><div>antes</div></td><td class="diff-marker">+</td><td class="diff-addedline"><div>depois</div></td></tr>' } };
		}
		if ( params.meta === 'siteinfo' || params.meta === 'allmessages' ) {
			return { query: { allmessages: [], restrictions: { types: [ 'edit', 'move', 'create' ], levels: [ '', 'autoconfirmed', 'sysop' ] } } };
		}
		if ( params.prop === 'revisions' && params.titles && /Discussão/.test( params.titles ) ) {
			const disc = ( opts.discussoes || {} )[ params.titles ];

			if ( !disc ) {
				return { query: { pages: [ { title: params.titles, missing: true } ] } };
			}
			return { query: { pages: [ { title: params.titles, revisions: params.rvprop === 'content' ?
				[ { slots: { main: { content: disc.texto || '' } } } ] : ( disc.revisoes || [] ) } ] } };
		}
		if ( /^revisions/.test( params.prop || '' ) && /^ids\|user\|timestamp/.test( params.rvprop || '' ) ) {
			return { query: { pages: [ { title: params.titles, revisions: historico( params.titles ) } ] } };
		}
		return { query: { pages: [ { title: params.titles, missing: true } ] } };
	}

	function Api() {}
	Api.prototype.get = function ( params ) {
		consultas.push( params );
		const r = responder( params );

		if ( r && r.erro ) {
			return R( r.erro, { error: { code: r.erro, info: r.erro } } );
		}
		return r && typeof r.then === 'function' ? r : $.Deferred().resolve( r, {} ).promise();
	};
	Api.prototype.postWithToken = function ( type, params ) {
		calls.push( Object.assign( { _token: type }, params ) );
		const r = opts.onPost ? opts.onPost( params ) : undefined;

		if ( r && r.error ) {
			return R( r.error.code, r );
		}
		return D( r || { [ params.action ]: { result: 'Success' } } );
	};
	Api.prototype.post = Api.prototype.postWithToken;
	Api.prototype.saveOption = function ( k, v ) {
		salvas.push( [ k, v ] );
		return D( {} );
	};
	Api.prototype.loadMessagesIfMissing = () => D();
	Api.prototype.getErrorMessage = () => $( '<span>' ).text( 'erro' );
	Api.prototype.edit = function ( title, transform ) {
		const self = this;

		return $.when( transform( { content: '', timestamp: '2026-01-01T00:00:00Z' } ) ).then( ( p ) =>
			self.postWithToken( 'csrf', Object.assign( { action: 'edit', title: title }, p ) ) );
	};

	const storage = {};
	$.ajax = function ( o ) {
		const r = opts.ajax ? opts.ajax( o ) : undefined;

		return r !== undefined ? D( r ) : $.Deferred().reject( { status: 0 } ).promise();
	};

	w.mw = {
		config: { get: ( k ) => ( k === undefined ? config : config[ k ] ), set: ( k, v ) => {
			config[ k ] = v;
		} },
		Api: Api,
		util: {
			getUrl: ( t, p ) => '/wiki/' + encodeURIComponent( String( t || '' ).replace( / /g, '_' ) ) + ( p ? '?' + $.param( p ) : '' ),
			getParamValue: () => null,
			isIPAddress: ( s ) => /^\d+\.\d+\.\d+\.\d+$/.test( s ) || /^[0-9a-f]*:[0-9a-f:]+$/i.test( s ),
			addPortletLink: ( portlet, href, texto, id ) => {
				const li = w.document.createElement( 'li' );

				li.id = id;
				li.innerHTML = '<a></a>';
				li.firstChild.textContent = texto;
				li.firstChild.setAttribute( 'href', href );
				( w.document.querySelector( '#' + portlet + ' ul' ) || w.document.body ).appendChild( li );
				return li;
			},
			escapeRegExp: ( s ) => s.replace( /[\\^$.*+?()[\]{}|]/g, '\\$&' ),
			wikiScript: () => '/w/index.php',
			$content: $( '#bodyContent' )
		},
		user: {
			getName: () => user,
			isAnon: () => false,
			getRights: () => D( rights ),
			options: { get: ( k ) => ( k in opcoes ? opcoes[ k ] : null ), set: ( k, v ) => {
				opcoes[ k ] = v;
			} },
			tokens: { get: () => 'x' }
		},
		storage: {
			get: ( k ) => ( k in storage ? storage[ k ] : null ),
			set: ( k, v ) => {
				storage[ k ] = v;
				return true;
			},
			remove: ( k ) => {
				delete storage[ k ];
			},
			getObject: () => null, setObject: () => {},
			session: { getObject: () => null, setObject: () => {}, remove: () => {} }
		},
		// Hooks de verdade, com memória (como o mw.hook do MediaWiki)
		hook: ( nome ) => {
			const h = hooks[ nome ] || ( hooks[ nome ] = { fns: [], dados: null } );

			return {
				add: function ( fn ) {
					h.fns.push( fn );
					if ( h.dados ) {
						fn.apply( null, h.dados );
					}
					return this;
				},
				fire: function ( ...args ) {
					h.dados = args;
					h.fns.slice().forEach( ( fn ) => fn.apply( null, args ) );
					return this;
				}
			};
		},
		notify: ( m, o ) => {
			notificacoes.push( typeof m === 'string' ? m : $( m ).text() );
			return D();
		},
		message: ( k ) => ( { exists: () => false, text: () => k, plain: () => k, parse: () => k } ),
		loader: { using: () => D(), load: () => {}, getState: () => 'ready', getScript: () => D() },
		libs: {}
	};
	w.open = ( url ) => {
		abertas.push( url );
		return null;
	};
	w.confirm = () => true;
	w.atalaiaConfig = Object.assign( { fila: { intervalo: 3600, ordem: 'pontuacao' } }, opts.atalaiaConfig || {} );

	// Ronda: falso (objeto pronto) ou o verdadeiro (src do repositório do Ronda)
	if ( opts.ronda === true ) {
		w.rondaConfig = Object.assign( { dryRun: false, prefetch: false }, opts.rondaConfig || {} );
		RONDA_ARQUIVOS.forEach( ( f ) => w.eval( fs.readFileSync( path.join( RONDA_SRC, f ), 'utf8' ) + '\n//# sourceURL=' + f ) );
	} else if ( opts.ronda ) {
		w.ronda = opts.ronda( w, $ );
	}

	if ( opts.carregador ) {
		w.eval( fs.readFileSync( path.join( SRC, 'Atalaia-loader.js' ), 'utf8' ) );
	} else {
		ARQUIVOS.js.forEach( ( f ) => w.eval( fs.readFileSync( path.join( SRC, f ), 'utf8' ) + '\n//# sourceURL=' + f ) );
	}

	const amb = {
		w, $, A: w.atalaia, calls, consultas, notificacoes, abertas, salvas, opcoes, storage,
		esperar: ( ms ) => new Promise( ( r ) => setTimeout( r, ms || 0 ) ),
		/** Espera até a condição valer (ou o prazo acabar) */
		ate: async ( cond, prazo ) => {
			const fim = Date.now() + ( prazo || 3000 );

			while ( !cond() && Date.now() < fim ) {
				await new Promise( ( r ) => setTimeout( r, 15 ) );
			}
		},
		// No jsdom nada tem tamanho, então ":visible" não serve: vale o último diálogo aberto
		dialogo: () => $( '.ui-dialog' ).last(),
		botao: ( texto ) => $( '.ui-dialog' ).last().find( '.ui-dialog-buttonpane button' ).filter( function () {
			return $( this ).text() === texto;
		} ),
		tecla: ( key, alvo ) => {
			const ev = new w.KeyboardEvent( 'keydown', { key: key, bubbles: true } );

			( alvo || w.document.body ).dispatchEvent( ev );
		},
		/** Inicia o Atalaia (como o carregador faz) e espera a primeira consulta */
		iniciar: async () => {
			await w.atalaia.iniciar();
			// Espera a primeira consulta chegar e o diff da edição aberta carregar
			await amb.ate( () => {
				const app = w.atalaia.app;

				return !app || ( !app.consulta.ocupada && app.consulta.rcids && Object.keys( app.consulta.rcids ).length > 0 &&
					( !app.atual || !$( '.atalaia-carregando' ).length ) );
			} );
			await amb.esperar( 10 );
			return w.atalaia;
		},
		fechar: () => {
			if ( amb.fechado ) {
				return;
			}
			amb.fechado = true;
			if ( w.atalaia && w.atalaia.desmontar ) {
				w.atalaia.desmontar();
			}
			w.close();
		}
	};
	abertos.push( amb );
	return amb;
}

module.exports = { criar, rc, temRonda, RONDA_SRC };
