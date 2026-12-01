/**
 * Verificações rápidas, sem navegador:
 * - sintaxe de todos os arquivos de src/ e das ferramentas;
 * - a versão do package.json é a mesma de atalaia.version (src/Atalaia-core.js)
 *   e tem entrada no topo do CHANGELOG.md;
 * - toda chave usada em msg( '…' ) existe em src/Atalaia-mensagens.js;
 * - todo ícone usado (icone( '…' ) e icon: '…') existe em src/Atalaia-icones.js;
 * - a lista de arquivos é a mesma em src/, no carregador, nas ferramentas e nos testes.
 *
 * Uso (na raiz do repositório):  npm run verificar
 */
'use strict';

const fs = require( 'fs' );
const path = require( 'path' );
const vm = require( 'vm' );
const { execFileSync } = require( 'child_process' );

const root = path.resolve( __dirname, '..' );
const src = path.join( root, 'src' );
const ARQUIVOS = require( './arquivos.js' );
let erros = 0;

function erro( m ) {
	console.error( '✗ ' + m );
	erros++;
}

// 1. Sintaxe
const js = fs.readdirSync( src ).filter( ( f ) => f.endsWith( '.js' ) ).map( ( f ) => path.join( src, f ) )
	.concat( fs.readdirSync( __dirname ).filter( ( f ) => f.endsWith( '.js' ) ).map( ( f ) => path.join( __dirname, f ) ) );

js.forEach( ( f ) => {
	try {
		execFileSync( process.execPath, [ '--check', f ], { stdio: 'pipe' } );
	} catch ( e ) {
		erro( 'sintaxe: ' + path.relative( root, f ) + '\n' + String( e.stderr || e.message ) );
	}
} );

// 2. Versão
const core = fs.readFileSync( path.join( src, 'Atalaia-core.js' ), 'utf8' );
const versao = ( /version:\s*'([^']+)'/.exec( core ) || [] )[ 1 ];
const pkg = JSON.parse( fs.readFileSync( path.join( root, 'package.json' ), 'utf8' ) );
const changelog = fs.readFileSync( path.join( root, 'CHANGELOG.md' ), 'utf8' );

if ( !versao ) {
	erro( 'atalaia.version não encontrada em src/Atalaia-core.js' );
} else {
	if ( pkg.version !== versao ) {
		erro( 'versões diferentes: package.json ' + pkg.version + ', src/Atalaia-core.js ' + versao );
	}
	const primeira = ( /^##\s+(\d+\.\d+\.\d+)/m.exec( changelog ) || [] )[ 1 ];

	if ( primeira !== versao ) {
		erro( 'a primeira versão do CHANGELOG.md (' + primeira + ') não é ' + versao );
	}
}

// 3. Arquivos: os de src/ são os da lista, e a lista é a mesma no carregador
const emSrc = fs.readdirSync( src ).filter( ( f ) => /\.(js|css)$/.test( f ) && f !== 'Atalaia-loader.js' ).sort();
const lista = ARQUIVOS.js.concat( ARQUIVOS.css ).sort();

if ( JSON.stringify( emSrc ) !== JSON.stringify( lista ) ) {
	erro( 'ferramentas/arquivos.js não bate com src/: ' + emSrc.join( ', ' ) );
}
[ 'src/Atalaia-loader.js', 'ferramentas/carregar-no-console.js' ].forEach( ( f ) => {
	const texto = fs.readFileSync( path.join( root, f ), 'utf8' );
	const trecho = ( /(?:FILES|files) = \[([\s\S]*?)\]/.exec( texto ) || [] )[ 1 ] || '';

	if ( JSON.stringify( ( trecho.match( /'([^']+)'/g ) || [] ).map( ( s ) => s.slice( 1, -1 ) ) ) !== JSON.stringify( ARQUIVOS.js ) ) {
		erro( 'a lista de arquivos de ' + f + ' não é a de ferramentas/arquivos.js (mesma ordem)' );
	}
} );
const deps = ( /DEPS = \[([\s\S]*?)\]/.exec( fs.readFileSync( path.join( src, 'Atalaia-loader.js' ), 'utf8' ) ) || [] )[ 1 ] || '';

if ( JSON.stringify( ( deps.match( /'([^']+)'/g ) || [] ).map( ( s ) => s.slice( 1, -1 ) ) ) !== JSON.stringify( ARQUIVOS.dependencias ) ) {
	erro( 'as dependências (DEPS) do carregador não são as de ferramentas/arquivos.js' );
}

// 4. Mensagens e ícones
const caixa = {};

caixa.window = caixa;
vm.createContext( caixa );
vm.runInContext( fs.readFileSync( path.join( src, 'Atalaia-mensagens.js' ), 'utf8' ), caixa );
caixa.atalaia = {};
vm.runInContext( fs.readFileSync( path.join( src, 'Atalaia-icones.js' ), 'utf8' ), caixa );
const mensagens = caixa.atalaiaMessages || {};
const icones = caixa.atalaia.icones || {};
let usos = 0, usosIcones = 0;

fs.readdirSync( src ).filter( ( f ) => f.endsWith( '.js' ) && f !== 'Atalaia-mensagens.js' && f !== 'Atalaia-loader.js' ).forEach( ( f ) => {
	const texto = fs.readFileSync( path.join( src, f ), 'utf8' );
	let m;
	const reMsg = /\bmsg\(\s*'([a-z0-9-]+)'/g;
	const reIcone = /\b(?:icone\(\s*|icon:\s*)'([a-z0-9-]+)'/g;
	// Chaves passadas de forma indireta (campos das preferências)
	const reIndireta = /'((?:pref|interface-secao|fila-ed|blocos|interface-ordem|interface-tema)-[a-z0-9-]+)'/g;

	while ( ( m = reIndireta.exec( texto ) ) ) {
		usos++;
		if ( !Object.prototype.hasOwnProperty.call( mensagens, m[ 1 ] ) ) {
			erro( 'mensagem inexistente em src/' + f + ': ' + m[ 1 ] );
		}
	}
	while ( ( m = reMsg.exec( texto ) ) ) {
		// Prefixo de chave montada (ex.: 'interface-tema-' + tema): as chaves ficam conferidas à mão
		if ( m[ 1 ].endsWith( '-' ) ) {
			continue;
		}
		usos++;
		if ( !Object.prototype.hasOwnProperty.call( mensagens, m[ 1 ] ) ) {
			erro( 'mensagem inexistente em src/' + f + ': ' + m[ 1 ] );
		}
	}
	while ( ( m = reIcone.exec( texto ) ) ) {
		usosIcones++;
		if ( !Object.prototype.hasOwnProperty.call( icones, m[ 1 ] ) ) {
			erro( 'ícone inexistente em src/' + f + ': ' + m[ 1 ] + ' (acrescente em ferramentas/gerar-icones.js)' );
		}
	}
} );

if ( erros ) {
	console.error( '\n' + erros + ' problema(s).' );
	process.exit( 1 );
}
console.log( '✓ ' + js.length + ' arquivos, versão ' + versao + ', ' + Object.keys( mensagens ).length + ' mensagens (' +
	usos + ' usos), ' + Object.keys( icones ).length + ' ícones (' + usosIcones + ' usos): tudo certo.' );
