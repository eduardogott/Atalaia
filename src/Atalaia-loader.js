/**
 * Atalaia — carregador para uso como script de usuário
 *
 * No common.js (ou no global.js do Meta):
 *   importScript( 'Usuário:Hyperxzy/Scripts/Atalaia-loader.js' );
 *
 * - Em Especial:Página em branco/Atalaia: baixa todos os arquivos e monta a tela cheia.
 * - Nas demais páginas: só põe "Atalaia" no menu Ferramentas e, se o Ronda estiver
 *   instalado, o botão Atalaia na barra dele. O resto do Atalaia só é baixado no
 *   primeiro clique, e a fila abre numa faixa logo abaixo da barra do Ronda.
 *
 * Para testar sem gravar nada, antes da linha acima:
 *   window.atalaiaConfig = { dryRun: true };
 */
/* global mw, $ */
( function () {
'use strict';

var BASE = 'Usuário:Hyperxzy/Scripts/',
	PAGINA = 'Atalaia',
	FILES = [
		'Atalaia-mensagens.js',
		'Atalaia-core.js',
		'Atalaia-icones.js',
		'Atalaia-catalogo.js',
		'Atalaia-fila.js',
		'Atalaia-filtros.js',
		'Atalaia-acoes.js',
		'Atalaia-interface.js',
		'Atalaia-blocos.js',
		'Atalaia-demo.js',
		'Atalaia-ronda.js'
	],
	STYLES = [ 'Atalaia.css' ],
	DEPS = [
		'jquery.ui',
		'mediawiki.api',
		'mediawiki.util',
		'mediawiki.user',
		'mediawiki.storage',
		'mediawiki.notification',
		'mediawiki.diff.styles'
	],
	carregando = null;

// Evita carregar duas vezes (ex.: script de usuário + gadget, ou o aplicativo de desktop)
if ( window.atalaiaLoaderStarted ) {
	return;
}
window.atalaiaLoaderStarted = true;

function log( level ) {
	// eslint-disable-next-line no-console
	console[ level ].apply( console, [ '[Atalaia]' ].concat( [].slice.call( arguments, 1 ) ) );
}

function url( file, type ) {
	return mw.config.get( 'wgScript' ) + '?' + $.param( { title: BASE + file, action: 'raw', ctype: type } );
}

/** Pede o texto de um arquivo; resolve com { file, code } ou { file, error } */
function request( file ) {
	return $.ajax( { url: url( file, 'text/javascript' ), dataType: 'text', cache: true } ).then(
		function ( code ) {
			return { file: file, code: code };
		},
		function ( xhr ) {
			return $.Deferred().resolve( { file: file, error: xhr.status || 'erro de rede' } ).promise();
		}
	);
}

/** Executa um arquivo já baixado; sourceURL dá o nome certo no console e no depurador */
function run( item ) {
	if ( item.error ) {
		log( 'error', 'não foi possível baixar ' + item.file + ' (' + item.error + ')' );
		return false;
	}
	try {
		$.globalEval( item.code + '\n//# sourceURL=' + item.file );
		return true;
	} catch ( e ) {
		log( 'error', 'erro ao executar ' + item.file, e );
		return false;
	}
}

/** Baixa e executa todos os arquivos (uma vez só); resolve com window.atalaia já iniciado */
function carregar() {
	if ( carregando ) {
		return carregando;
	}
	STYLES.forEach( function ( file ) {
		mw.loader.load( url( file, 'text/css' ), 'text/css' );
	} );
	carregando = $.when.apply( $, [ mw.loader.using( DEPS ) ].concat( FILES.map( request ) ) ).then( function () {
		var items = [].slice.call( arguments, 1 ),
			loaded = [];

		// Sem as mensagens, a tela ainda funciona, com as chaves no lugar dos textos
		if ( run( items[ 0 ] ) ) {
			loaded.push( items[ 0 ].file );
		}
		if ( !run( items[ 1 ] ) || !window.atalaia ) {
			log( 'error', 'o núcleo não carregou; nada mais foi executado.' );
			return $.Deferred().reject().promise();
		}
		loaded.push( items[ 1 ].file );
		items.slice( 2 ).forEach( function ( item ) {
			if ( run( item ) ) {
				loaded.push( item.file );
			}
		} );
		log( 'log', 'versão ' + window.atalaia.version + ' carregada: ' + loaded.join( ', ' ) );
		return window.atalaia.iniciar();
	}, function ( e ) {
		log( 'error', 'não foi possível carregar as dependências', e );
	} );
	return carregando;
}

/** Preferências salvas (só o que o carregador precisa saber antes de baixar o resto) */
function opcao( caminho, padrao ) {
	var salvas, v;

	function pegar( obj ) {
		return caminho.split( '.' ).reduce( function ( o, k ) {
			return o && typeof o === 'object' ? o[ k ] : undefined;
		}, obj );
	}
	try {
		salvas = JSON.parse( mw.user.options.get( 'userjs-atalaia' ) || '{}' );
	} catch ( e ) {
		salvas = {};
	}
	v = pegar( window.atalaiaConfig );
	if ( v === undefined ) {
		v = pegar( salvas );
	}
	return v === undefined ? padrao : v;
}

var titulo = String( mw.config.get( 'wgTitle' ) || '' ),
	naPagina = mw.config.get( 'wgCanonicalSpecialPageName' ) === 'Blankpage' &&
		titulo.slice( -( PAGINA.length + 1 ) ) === '/' + PAGINA;

window.atalaiaCarregar = carregar;

if ( naPagina ) {
	$( carregar );
	return;
}

// Demais páginas: item no menu Ferramentas
$.when( mw.loader.using( [ 'mediawiki.util' ] ), $.ready ).then( function () {
	mw.util.addPortletLink( 'p-tb', mw.util.getUrl( 'Special:BlankPage/' + PAGINA ), 'Atalaia', 't-atalaia',
		'Patrulha de mudanças recentes em tempo real (Atalaia)' );
} );

// Com o Ronda: botão Atalaia na barra, que abre a fila numa faixa abaixo dela. No Ronda
// 0.17.8 ou mais novo, o botão fica no menu Complementos (ronda.addons); antes, na barra
if ( opcao( 'ronda.usar', true ) !== false && opcao( 'ronda.botao', true ) !== false ) {
	mw.hook( 'ronda.ready' ).add( function ( ronda ) {
		var botao;

		if ( !ronda || !ronda.registerModule || ( ronda.getModule && ronda.getModule( 'atalaia' ) ) ) {
			return;
		}
		botao = {
			id: 'atalaia',
			label: 'Atalaia',
			title: 'Fila de mudanças recentes em tempo real (Atalaia), aberta logo abaixo da barra',
			order: 95,
			isAvailable: function () {
				return true;
			},
			open: function () {
				ronda.ui.togglePanel( 'atalaia', function ( $painel ) {
					$painel.addClass( 'atalaia-faixa-ronda' ).text( 'Carregando o Atalaia…' );
					carregar().then( function ( atalaia ) {
						return atalaia.ronda.abrirFaixa( $painel );
					} ).then( null, function () {
						$painel.text( 'Não foi possível carregar o Atalaia.' );
					} );
				} );
			}
		};
		// Ronda 0.17.8 ou mais novo: complemento (o Ronda remonta a barra sozinho)
		if ( ronda.addons && typeof ronda.addons.add === 'function' ) {
			botao.source = 'Atalaia';
			ronda.addons.add( botao );
			return;
		}
		ronda.registerModule( botao );
		// Ronda 0.16.0 ou mais novo: a barra já montada ganha o botão
		if ( ronda.refreshToolbar ) {
			ronda.refreshToolbar();
		}
	} );
}

}() );
