/**
 * Atalaia — carregar os arquivos do seu computador pelo console, sem criar páginas na wiki.
 *
 * 1. Na pasta src/ do repositório, sirva os arquivos localmente, por exemplo:
 *        python3 -m http.server 8000
 * 2. Abra https://pt.wikipedia.org/wiki/Especial:Página_em_branco/Atalaia (ou qualquer
 *    página, para ver só o botão no Ronda), abra o console (F12) e cole este trecho.
 *
 * Cada vez que você salvar um arquivo, basta colar o trecho de novo: os arquivos são
 * baixados sem cache e a tela anterior é desmontada.
 *
 * Se preferir não rodar servidor, use o dist/Atalaia-console.js (pacote único para colar).
 * O modo de simulação vem ligado: as leituras vão para a API, nenhuma escrita é enviada.
 */
( function () {
	var base = 'http://localhost:8000/',
		files = [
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
		];

	function url( file ) {
		return base + file + '?_=' + Date.now(); // sem cache
	}

	window.atalaiaConfig = { dryRun: true };
	if ( window.atalaia && window.atalaia.desmontar ) {
		window.atalaia.desmontar();
	}
	$( '#atalaia-console-css' ).remove();
	$( '<link rel="stylesheet" id="atalaia-console-css">' ).attr( 'href', url( 'Atalaia.css' ) ).appendTo( 'head' );

	mw.loader.using( [ 'jquery.ui', 'mediawiki.api', 'mediawiki.util', 'mediawiki.user', 'mediawiki.storage', 'mediawiki.notification', 'mediawiki.diff.styles' ] ).then( function () {
		return $.when.apply( $, files.map( function ( file ) {
			return $.ajax( { url: url( file ), dataType: 'text' } );
		} ) ).then( function () {
			var texts = [].slice.call( arguments ).map( function ( a ) {
				return a[ 0 ];
			} );

			delete window.atalaia;
			texts.forEach( function ( code, i ) {
				$.globalEval( code + '\n//# sourceURL=' + files[ i ] );
			} );
			window.atalaia.iniciar();
		} );
	} ).then( function () {
		// eslint-disable-next-line no-console
		console.log( '[Atalaia] carregado', window.atalaia );
	}, function ( e ) {
		// eslint-disable-next-line no-console
		console.error( '[Atalaia] falha ao carregar — o servidor local está rodando em ' + base + '?', e );
	} );
}() );
