// @target Usuário:Hyperxzy/Scripts/Atalaia-loader.js
// Atalaia — carregador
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

if ( window.atalaiaLoaderStarted ) {
	return;
}
window.atalaiaLoaderStarted = true;

function log( level ) {
	console[ level ].apply( console, [ '[Atalaia]' ].concat( [].slice.call( arguments, 1 ) ) );
}

function url( file, type ) {
	return mw.config.get( 'wgScript' ) + '?' + $.param( { title: BASE + file, action: 'raw', ctype: type } );
}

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

$.when( mw.loader.using( [ 'mediawiki.util' ] ), $.ready ).then( function () {
	mw.util.addPortletLink( 'p-tb', mw.util.getUrl( 'Special:BlankPage/' + PAGINA ), 'Atalaia', 't-atalaia',
		'Patrulha de mudanças recentes em tempo real (Atalaia)' );
} );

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
		if ( ronda.addons && typeof ronda.addons.add === 'function' ) {
			botao.source = 'Atalaia';
			ronda.addons.add( botao );
			return;
		}
		ronda.registerModule( botao );
		if ( ronda.refreshToolbar ) {
			ronda.refreshToolbar();
		}
	} );
}

}() );
//</nowiki>
