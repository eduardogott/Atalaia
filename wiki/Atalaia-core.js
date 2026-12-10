// @target Usuário:Hyperxzy/Scripts/Atalaia-loader.js
// Atalaia — núcleo (configuração, preferências, API, simulação)
// Documentação: [[Usuário:Hyperxzy/Atalaia]]
// Código-fonte: https://github.com/eduardogott/Atalaia
// Inspirado no Huggle e no [[:m:User:Krinkle/Tools/Real-Time Recent Changes|RTRC]]; integra-se ao [[Usuário:Little Sunshine/Ronda|Ronda]]
// Ícones: Codex (Wikimedia Foundation, licença MIT)
// [[Usuário:Hyperxzy/Scripts/Atalaia-loader.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-mensagens.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-core.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-icones.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-catalogo.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-fila.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-filtros.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-acoes.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-interface.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-blocos.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-demo.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-ronda.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia.css]]
//<nowiki>
( function () {
'use strict';

var api = new mw.Api( { parameters: { formatversion: 2 } } ),
	atalaia = window.atalaia = {
		version: '0.1.9',
		api: api,
		acoes: [],
		rights: [],
		iniciado: false,
		config: {
			tag: null,
			summarySuffix: ' (via [[Usuário:Hyperxzy/Atalaia|Atalaia]] #Atalaia)',
			dryRun: false,
			demo: false,
			pagina: 'Atalaia',
			watchlist: 'nochange',
			fila: {
				intervalo: 15,
				ordem: 'tempo',
				limite: 100,
				novato: 50,
				maximo: 300,
				alerta: 0,
				pularSuperadas: true
			},
			filas: [
				{ id: 'recentes', nome: 'Mudanças recentes', fonte: 'recentes', dominios: [ 0 ], usuarios: 'todos',
					naoPatrulhadas: true, novas: true },
				{ id: 'novatos', nome: 'Novatos', fonte: 'recentes', dominios: [ 0 ], usuarios: 'novatos',
					naoPatrulhadas: true, novas: true },
				{ id: 'novas', nome: 'Páginas novas', fonte: 'novas', dominios: [ 0 ], usuarios: 'todos',
					naoPatrulhadas: true, ordem: 'tempo' },
				{ id: 'vigiadas', nome: 'Páginas vigiadas', fonte: 'vigiadas', dominios: [], usuarios: 'todos',
					novas: true, ordem: 'tempo' }
			],
			filaAtiva: 'recentes',
			pontuacao: {
				dano: 60,
				maFe: 30,
				anonimo: 15,
				temporario: 15,
				novato: 10,
				grupos: {
					extendedconfirmed: -10,
					autoreviewer: -25,
					rollbacker: -30,
					eliminator: -30,
					sysop: -40,
					bureaucrat: -40
				},
				aviso: 15,
				remocao: 15,
				nova: 5,
				bloqueado: 40,
				bloqueioMinimo: 60,
				bloqueiosAnteriores: [
					{ dias: 7, pontos: 40 },
					{ dias: 30, pontos: 25 },
					{ dias: 90, pontos: 15 },
					{ dias: 365, pontos: 10 }
				],
				revertidas: 40,
				filtro: 3,
				global: 40,
				outraWiki: 10,
				etiquetas: {
					'mw-blank': 40,
					'mw-replace': 25,
					'mw-removed-redirect': 10,
					'mw-changed-redirect-target': 5,
					'mw-rollback': -40,
					'mw-undo': -25,
					'mw-manual-revert': -20
				}
			},
			revert: {
				summary: 'Desfeita(s) uma ou mais edições de [[Special:Contribs/$2|$2]]',
				agfSummary: 'Revertidas edições de boa-fé de [[Special:Contribs/$2|$2]]: $4',
				warnSummary: 'Revertidas edições de [[Special:Contribs/$2|$2]] ($4)',
				vandalSummary: 'Revertidas edições de [[Special:Contribs/$2|$2]] identificadas como vandalismo',
				patrol: true,
				proxima: true,
				confirmarGrupos: [ 'autoreviewer', 'rollbacker', 'sysop' ],
				confirmarGruposAdmin: [ 'sysop' ]
			},
			protecao: {
				reversoes: 3,
				horas: 24,
				pedidos: 'Wikipédia:Pedidos/Proteção'
			},
			estatisticas: true,
			avisos: {
				janela: 30,
				marca: true,
				confirmar: true,
				aposVandalismo: 'automatico',
				boasVindas: true,
				sugerirBloqueio: true,
				vandalismPage: 'Wikipédia:Pedidos/Notificações de vandalismo'
			},
			aprovar: {
				agradecer: true,
				boasVindas: false
			},
			blocos: null,
			blocosLargura: 340,
			blocosLarguraEsquerda: 300,
			barra: {
				modo: 'icones',
				rotulos: false,
				itens: null
			},
			atalhos: {},
			diff: {
				estilo: 'lado'
			},
			ronda: {
				usar: true,
				avisar: true,
				botao: true
			},
			listaBranca: [],
			filtros: {
				ativo: true,
				pagina: null,
				paginas: [],
				desligados: [],
				lista: [],
				recarregar: 5,
				volume: 0.5
			}
		}
	};

atalaia.messages = $.extend( {}, window.atalaiaMessages || {}, ( window.atalaiaConfig && window.atalaiaConfig.messages ) || {} );

atalaia.msg = function ( key ) {
	var args = [].slice.call( arguments, 1 ),
		text = Object.prototype.hasOwnProperty.call( atalaia.messages, key ) ? atalaia.messages[ key ] : null;

	if ( text === null ) {
		console.warn( '[Atalaia] mensagem inexistente: ' + key );
		return '⧼' + key + '⧽';
	}
	return String( text )
		.replace( /\{\{PLURAL:\$(\d+)\|([^|}]*)\|([^}]*)\}\}/g, function ( m, n, one, many ) {
			return Math.abs( Number( args[ n - 1 ] ) ) < 2 ? one : many;
		} )
		.replace( /\$(\d+)/g, function ( m, n ) {
			return args[ n - 1 ] === undefined ? m : String( args[ n - 1 ] );
		} );
};

atalaia.OPCAO = 'userjs-atalaia';
var FIXOS = [ 'summarySuffix', 'tag' ];

function simples( v ) {
	return v !== null && typeof v === 'object' && !Array.isArray( v );
}

function mesclar( destino, origem ) {
	Object.keys( origem || {} ).forEach( function ( k ) {
		if ( simples( origem[ k ] ) && simples( destino[ k ] ) ) {
			mesclar( destino[ k ], origem[ k ] );
		} else if ( origem[ k ] !== undefined ) {
			destino[ k ] = Array.isArray( origem[ k ] ) ? origem[ k ].slice() : simples( origem[ k ] ) ? $.extend( true, {}, origem[ k ] ) : origem[ k ];
		}
	} );
	return destino;
}

function lerSalvas() {
	var texto = mw.user.options.get( atalaia.OPCAO ),
		v;

	try {
		v = texto ? JSON.parse( texto ) : {};
	} catch ( e ) {
		console.warn( '[Atalaia] preferências salvas ilegíveis; usando o padrão', e );
		v = {};
	}
	if ( !simples( v ) ) {
		v = {};
	}
	FIXOS.forEach( function ( k ) {
		delete v[ k ];
	} );
	return v;
}

atalaia.mesclar = mesclar;
atalaia.padrao = $.extend( true, {}, atalaia.config );
atalaia.salvas = lerSalvas();
mesclar( atalaia.config, atalaia.salvas );
mesclar( atalaia.config, window.atalaiaConfig || {} );

atalaia.obter = function ( obj, caminho ) {
	return caminho.split( '.' ).reduce( function ( o, k ) {
		return o === undefined || o === null ? undefined : o[ k ];
	}, obj );
};

atalaia.definir = function ( obj, caminho, valor ) {
	var partes = caminho.split( '.' ),
		ultimo = partes.pop();

	partes.forEach( function ( k ) {
		if ( !simples( obj[ k ] ) ) {
			obj[ k ] = {};
		}
		obj = obj[ k ];
	} );
	obj[ ultimo ] = valor;
};

atalaia.salvarPreferencias = function ( mudancas ) {
	var salvas = $.extend( true, {}, atalaia.salvas ),
		texto;

	Object.keys( mudancas ).forEach( function ( caminho ) {
		var valor = mudancas[ caminho ];

		atalaia.definir( atalaia.config, caminho, Array.isArray( valor ) ? valor.slice() : valor );
		if ( JSON.stringify( atalaia.obter( atalaia.padrao, caminho ) ) === JSON.stringify( valor ) ) {
			atalaia.definir( salvas, caminho, undefined );
		} else {
			atalaia.definir( salvas, caminho, valor );
		}
	} );
	texto = JSON.stringify( salvas );
	atalaia.salvas = JSON.parse( texto );
	if ( mw.user.options.set ) {
		mw.user.options.set( atalaia.OPCAO, texto );
	}
	return new mw.Api().saveOption( atalaia.OPCAO, texto );
};

atalaia.comSufixo = function ( texto ) {
	var sufixo = atalaia.config.summarySuffix;

	if ( !sufixo || !texto || texto.slice( -sufixo.length ) === sufixo ) {
		return texto;
	}
	return texto + sufixo;
};

atalaia.params = function ( params ) {
	if ( atalaia.config.tag ) {
		params.tags = atalaia.config.tag;
	}
	[ 'summary', 'reason' ].forEach( function ( k ) {
		if ( typeof params[ k ] === 'string' ) {
			params[ k ] = params[ k ].trim() ? atalaia.comSufixo( params[ k ] ) : ( atalaia.config.summarySuffix || '' ).trim();
		}
	} );
	return params;
};

atalaia.post = function ( params, token ) {
	return api.postWithToken( token || 'csrf', atalaia.params( params ) );
};

atalaia.literal = function ( valor ) {
	var texto = valor === null || valor === undefined ? '' : String( valor );

	return function () {
		return texto;
	};
};

atalaia.erro = function ( codigo, dados ) {
	if ( dados && typeof dados === 'object' && dados.error && dados.error.info ) {
		return dados.error.info;
	}
	if ( dados && typeof dados === 'object' && api.getErrorMessage ) {
		try {
			return api.getErrorMessage( dados ).text();
		} catch ( e ) {}
	}
	return String( codigo || atalaia.msg( 'core-erro-desconhecido' ) );
};

if ( atalaia.config.dryRun ) {
	api.postWithToken = function ( tipo, params ) {
		var p = $.extend( {}, params );

		console.log( '[Atalaia] SIMULAÇÃO — ' + p.action + ( p.title ? ' em "' + p.title + '"' : '' ), p );
		mw.notify( atalaia.msg( 'core-simulacao-nada-salvo', p.action, p.title ? ' — ' + p.title : '' ),
			{ title: atalaia.msg( 'core-nome' ), type: 'warn' } );
		return $.Deferred().resolve( {
			edit: { result: 'Success', newrevid: 0 },
			rollback: {},
			patrol: {},
			result: { success: 1 }
		} ).promise();
	};
}

atalaia.can = function ( direito ) {
	return atalaia.rights.indexOf( direito ) !== -1;
};

atalaia.ehTemporario = function ( nome ) {
	if ( mw.util.isTemporaryUser ) {
		return mw.util.isTemporaryUser( nome );
	}
	return /^~\d{4}-/.test( String( nome || '' ) );
};

atalaia.ehIP = function ( nome ) {
	return !!nome && mw.util.isIPAddress( nome, true );
};

atalaia.discussao = function ( usuario ) {
	return ( mw.config.get( 'wgFormattedNamespaces' ) || {} )[ 3 ] + ':' + usuario;
};

atalaia.paginaApp = function () {
	return 'Special:BlankPage/' + atalaia.config.pagina;
};

atalaia.ehPaginaApp = function () {
	var titulo = String( mw.config.get( 'wgTitle' ) || '' ),
		sufixo = '/' + atalaia.config.pagina;

	return mw.config.get( 'wgCanonicalSpecialPageName' ) === 'Blankpage' &&
		titulo.slice( -sufixo.length ) === sufixo;
};

atalaia.listaUsuarios = function ( valor ) {
	var lista = Array.isArray( valor ) ? valor : String( valor || '' ).split( /[\n,]/ );

	return lista.map( function ( u ) {
		u = String( u ).replace( /_/g, ' ' ).trim();
		return u.charAt( 0 ).toUpperCase() + u.slice( 1 );
	} ).filter( function ( u, i, todos ) {
		return u && todos.indexOf( u ) === i;
	} );
};

atalaia.icone = function ( nome ) {
	var caminho = ( atalaia.icones || {} )[ nome ] || ( atalaia.icones || {} ).ronda || '';

	return $( '<span class="atalaia-icone" aria-hidden="true"></span>' )
		.html( '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="20" height="20">' + caminho + '</svg>' );
};

atalaia.pressionavel = function ( $el, fn ) {
	return $el.attr( { role: 'button', tabindex: 0 } ).on( 'click', fn ).on( 'keydown', function ( e ) {
		if ( e.key === 'Enter' || e.key === ' ' ) {
			e.preventDefault();
			e.stopPropagation();
			fn( e );
		}
	} );
};

atalaia.dialogo = function ( opts ) {
	var id = ++dialogos,
		largura = opts.width || 520,
		estreito = $( window ).width() < largura + 32,
		$dlg = $( '<div class="atalaia-form"></div>' ).append( opts.content );

	$dlg.dialog( {
		open: function () {
			$( '.ui-widget-overlay' ).last().addClass( 'atalaia-dialogo-fundo' );
			ajustarDialogo( $dlg );
		},
		title: opts.title,
		dialogClass: 'atalaia-dialogo' + ( estreito ? ' atalaia-dialogo-estreito' : '' ),
		modal: true,
		width: estreito ? $( window ).width() - 16 : largura,
		maxHeight: Math.round( $( window ).height() * 0.88 ),
		buttons: opts.buttons || [ {
			text: atalaia.msg( 'core-fechar' ),
			click: function () {
				$( this ).dialog( 'close' );
			}
		} ],
		close: function () {
			$( window ).off( 'resize.atalaiaDlg' + id );
			if ( opts.close ) {
				opts.close();
			}
			$dlg.dialog( 'destroy' ).remove();
		}
	} );
	$( window ).on( 'resize.atalaiaDlg' + id, function () {
		ajustarDialogo( $dlg );
	} );
	return $dlg;
};

var dialogos = 0;

function ajustarDialogo( $dlg ) {
	var $ui = $dlg.closest( '.ui-dialog' ),
		janela = window.innerHeight || $( window ).height(),
		largura = window.innerWidth || $( window ).width(),
		resto, alto;

	if ( !$ui.length ) {
		return;
	}
	if ( $ui.outerWidth() > largura - 16 ) {
		$ui.css( 'width', Math.max( 200, largura - 16 ) + 'px' );
	}
	resto = ( $ui.outerHeight() - $dlg.outerHeight() ) || 110;
	alto = Math.max( 120, janela - resto - 24 );
	$dlg.css( { maxHeight: alto + 'px', overflowY: 'auto', height: 'auto' } );
	$ui.css( {
		top: Math.max( 8, ( window.pageYOffset || 0 ) + ( janela - $ui.outerHeight() ) / 2 ) + 'px',
		left: Math.max( 8, ( window.pageXOffset || 0 ) + ( largura - $ui.outerWidth() ) / 2 ) + 'px'
	} );
}

atalaia.ajustarDialogo = ajustarDialogo;

atalaia.fechar = function ( $dlg ) {
	$dlg.dialog( 'close' );
};

atalaia.avisar = function ( texto, tipo ) {
	mw.notify( texto, { title: atalaia.msg( 'core-nome' ), type: tipo || 'info' } );
};

var memo = {};

atalaia.memo = function ( chave, fn ) {
	if ( !memo[ chave ] ) {
		memo[ chave ] = fn();
		memo[ chave ].then( null, function () {
			delete memo[ chave ];
		} );
	}
	return memo[ chave ];
};

atalaia.esquecer = function ( chave ) {
	delete memo[ chave ];
};

atalaia.registrarAcao = function ( acao ) {
	atalaia.acoes = atalaia.acoes.filter( function ( a ) {
		return a.id !== acao.id;
	} );
	atalaia.acoes.push( $.extend( { origem: 'atalaia' }, acao ) );
};

atalaia.acao = function ( id ) {
	return atalaia.acoes.filter( function ( a ) {
		return a.id === id;
	} )[ 0 ] || null;
};

atalaia.iniciar = function () {
	if ( atalaia.iniciando ) {
		return atalaia.iniciando;
	}
	if ( atalaia.demo && atalaia.demo.pedida() ) {
		atalaia.demo.ativar();
	}
	atalaia.iniciando = mw.user.getRights().then( function ( rights ) {
		atalaia.rights = atalaia.demo && atalaia.demo.ativo ? atalaia.demo.direitos.slice() : rights || [];
		atalaia.iniciado = true;
		if ( atalaia.ehPaginaApp() && atalaia.montar ) {
			atalaia.montar( 'tela' );
		}
		mw.hook( 'atalaia.ready' ).fire( atalaia );
		return atalaia;
	} );
	return atalaia.iniciando;
};

$( function () {
	if ( atalaia.montar ) {
		atalaia.iniciar();
	}
} );

}() );
//</nowiki>
