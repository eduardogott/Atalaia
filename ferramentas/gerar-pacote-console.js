/**
 * Gera dist/Atalaia-console.js: todos os arquivos do Atalaia (e o CSS) num único
 * trecho para colar no console do navegador, sem criar páginas na wiki.
 * Abra Especial:Página_em_branco/Atalaia, cole o arquivo inteiro no console e
 * pressione Enter: a tela do Atalaia é montada. Em outras páginas, com o Ronda
 * instalado, aparece o botão Atalaia na barra dele.
 * Simulação ligada: nada é gravado. Para gravar de verdade, troque para dryRun: false.
 *
 * Uso (na raiz do repositório):  npm run console
 */
'use strict';

const fs = require( 'fs' );
const path = require( 'path' );
const ARQUIVOS = require( './arquivos.js' );

const root = path.resolve( __dirname, '..' );
const dir = path.join( root, 'src' );
const css = ARQUIVOS.css.map( ( f ) => fs.readFileSync( path.join( dir, f ), 'utf8' ) ).join( '\n' );
const body = ARQUIVOS.js.map( ( f ) =>
	'/* ===== ' + f + ' ===== */\n' + fs.readFileSync( path.join( dir, f ), 'utf8' )
).join( '\n' );

const out = `/**
 * Atalaia — pacote para o console (gerado por gerar-pacote-console.js).
 * Abra Especial:Página_em_branco/Atalaia, cole este arquivo inteiro no console e pressione Enter.
 * Simulação ligada: nada é gravado. Para gravar de verdade, troque para dryRun: false.
 */
window.atalaiaConfig = { dryRun: true };

mw.loader.using( ${ JSON.stringify( ARQUIVOS.dependencias ) } ).then( function () {
// Permite colar de novo sem duplicar a tela
if ( window.atalaia && window.atalaia.desmontar ) {
	window.atalaia.desmontar();
}
delete window.atalaia;
$( '#atalaia-console-css' ).remove();
$( '<style id="atalaia-console-css"></style>' ).text( ${ JSON.stringify( css ) } ).appendTo( 'head' );

${ body }
window.atalaia.iniciar();
console.log( '[Atalaia] carregado', window.atalaia );
} );
`;

fs.mkdirSync( path.join( root, 'dist' ), { recursive: true } );
fs.writeFileSync( path.join( root, 'dist', 'Atalaia-console.js' ), out );
console.log( 'dist/Atalaia-console.js gerado (' + Math.round( out.length / 1024 ) + ' KB)' );
