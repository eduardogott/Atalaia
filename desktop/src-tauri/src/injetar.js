/*
 * Atalaia — aplicativo de desktop: executado em cada página da janela, antes dos
 * scripts dela (initialization_script do Tauri).
 *
 * - Carrega o carregador do Atalaia publicado na wiki (o mesmo do common.js; se a
 *   pessoa já o tiver no common.js, ele não roda duas vezes) e, se ela quiser, o do Ronda.
 * - Ligações que abririam outra aba (target=_blank, window.open) vão para o navegador padrão.
 * - window.atalaiaDesktop avisa o Atalaia que ele está no aplicativo (a opção
 *   "Carregar também o Ronda" aparece nas preferências).
 */
( function () {
	'use strict';

	var ATALAIA = 'Usuário:Hyperxzy/Scripts/Atalaia-loader.js',
		RONDA = 'Usuário:Little Sunshine/Scripts/Ronda-loader.js',
		CHAVE_RONDA = 'atalaia-desktop-ronda',
		tentativas = 0;

	if ( window.top !== window || !/(^|\.)wikipedia\.org$/.test( location.hostname ) ) {
		return;
	}

	function lerRonda() {
		try {
			return window.localStorage.getItem( CHAVE_RONDA ) === '1';
		} catch ( e ) {
			return false;
		}
	}

	window.atalaiaDesktop = {
		versao: '0.1.0',
		ronda: lerRonda(),
		definirRonda: function ( sim ) {
			try {
				window.localStorage.setItem( CHAVE_RONDA, sim ? '1' : '0' );
			} catch ( e ) {}
			this.ronda = !!sim;
		}
	};

	function tauri() {
		return window.__TAURI__ || null;
	}

	function abrirFora( endereco ) {
		var t = tauri();

		if ( t && t.opener && t.opener.openUrl ) {
			t.opener.openUrl( new URL( endereco, location.href ).href );
			return true;
		}
		return false;
	}

	// Outra aba = navegador padrão
	document.addEventListener( 'click', function ( e ) {
		var a = e.target && e.target.closest && e.target.closest( 'a[target="_blank"]' );

		if ( a && a.href && abrirFora( a.href ) ) {
			e.preventDefault();
		}
	}, true );
	var abrirOriginal = window.open;

	window.open = function ( endereco ) {
		if ( endereco && abrirFora( endereco ) ) {
			return null;
		}
		return abrirOriginal.apply( window, arguments );
	};

	function carregar( titulo ) {
		window.mw.loader.load( location.origin + '/w/index.php?title=' + encodeURIComponent( titulo ) +
			'&action=raw&ctype=text/javascript' );
	}

	// Espera o mw (ResourceLoader) da página
	( function esperar() {
		var mw = window.mw;

		if ( !mw || !mw.loader || !mw.loader.using ) {
			if ( ++tentativas < 300 ) {
				setTimeout( esperar, 100 );
			}
			return;
		}
		mw.loader.using( [ 'mediawiki.util', 'user.options' ] ).then( function () {
			if ( !window.atalaiaLoaderStarted ) {
				carregar( ATALAIA );
			}
			if ( window.atalaiaDesktop.ronda && !window.ronda && !window.rondaLoaderStarted ) {
				carregar( RONDA );
			}
		} );
	}() );
}() );
