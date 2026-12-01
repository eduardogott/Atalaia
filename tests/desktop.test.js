'use strict';

/*
 * Script que o aplicativo de desktop executa em cada página
 * (desktop/src-tauri/src/injetar.js): carrega o Atalaia (e o Ronda, se pedido) e
 * manda as ligações de outra aba para o navegador padrão.
 */
const test = require( 'node:test' );
const assert = require( 'node:assert' );
const fs = require( 'fs' );
const path = require( 'path' );
const { JSDOM } = require( 'jsdom' );

const INJETAR = fs.readFileSync( path.join( __dirname, '..', 'desktop', 'src-tauri', 'src', 'injetar.js' ), 'utf8' );

function janela( url, opts ) {
	const dom = new JSDOM( '<!doctype html><body><a id="fora" target="_blank" href="/wiki/Brasil">Brasil</a></body>', { url: url, runScripts: 'outside-only' } );
	const w = dom.window;
	const carregados = [];
	const abertos = [];

	if ( opts && opts.ronda ) {
		w.localStorage.setItem( 'atalaia-desktop-ronda', '1' );
	}
	w.__TAURI__ = { opener: { openUrl: ( u ) => abertos.push( u ) } };
	w.eval( INJETAR );
	// O mw da página chega depois do script do aplicativo
	w.mw = { loader: {
		using: () => ( { then: ( fn ) => fn() } ),
		load: ( u ) => carregados.push( decodeURIComponent( u ) )
	} };
	return { w, carregados, abertos, fechar: () => w.close() };
}

test( 'carrega o Atalaia; o Ronda só se a pessoa pediu', async () => {
	const a = janela( 'https://pt.wikipedia.org/wiki/Especial:P%C3%A1gina_em_branco/Atalaia' );

	await new Promise( ( r ) => setTimeout( r, 250 ) );
	assert.deepStrictEqual( a.carregados, [ 'https://pt.wikipedia.org/w/index.php?title=Usuário:Hyperxzy/Scripts/Atalaia-loader.js&action=raw&ctype=text/javascript' ] );
	assert.strictEqual( a.w.atalaiaDesktop.ronda, false );
	a.fechar();

	const b = janela( 'https://pt.wikipedia.org/wiki/Brasil', { ronda: true } );

	await new Promise( ( r ) => setTimeout( r, 250 ) );
	assert.strictEqual( b.carregados.length, 2 );
	assert.match( b.carregados[ 1 ], /Little Sunshine\/Scripts\/Ronda-loader\.js/ );
	b.w.atalaiaDesktop.definirRonda( false );
	assert.strictEqual( b.w.localStorage.getItem( 'atalaia-desktop-ronda' ), '0' );
	b.fechar();
} );

test( 'ligações de outra aba vão para o navegador padrão', () => {
	const a = janela( 'https://pt.wikipedia.org/wiki/Especial:P%C3%A1gina_em_branco/Atalaia' );

	a.w.document.getElementById( 'fora' ).click();
	a.w.open( '/wiki/Portugal' );
	assert.deepStrictEqual( a.abertos, [ 'https://pt.wikipedia.org/wiki/Brasil', 'https://pt.wikipedia.org/wiki/Portugal' ] );
	a.fechar();
} );

test( 'fora da Wikipédia (ex.: tela de login unificado) não faz nada', async () => {
	const a = janela( 'https://auth.wikimedia.org/ptwiki/wiki/Especial:Entrar' );

	await new Promise( ( r ) => setTimeout( r, 250 ) );
	assert.strictEqual( a.carregados.length, 0 );
	assert.strictEqual( a.w.atalaiaDesktop, undefined );
	a.fechar();
} );
