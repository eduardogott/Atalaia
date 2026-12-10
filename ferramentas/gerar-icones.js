/**
 * Gera src/Atalaia-icones.js com os ícones usados pela barra de ações, copiados
 * do pacote @wikimedia/codex-icons (licença MIT, Wikimedia Foundation). Só os
 * caminhos SVG entram; nada é baixado na wiki.
 *
 * Uso (na raiz do repositório):
 *   npm install --no-save @wikimedia/codex-icons
 *   npm run icones
 *   ou: node ferramentas/gerar-icones.js [caminho do codex-icons.json]
 *
 * Para acrescentar um ícone, ponha o nome do Atalaia e o do Codex em ICONES
 * (sem o prefixo cdxIcon) e rode de novo. O arquivo gerado fica no repositório.
 */
'use strict';

const fs = require( 'fs' );
const path = require( 'path' );

const root = path.resolve( __dirname, '..' );
const fonte = process.argv[ 2 ] || path.join( root, 'node_modules', '@wikimedia', 'codex-icons', 'dist', 'codex-icons.json' );

// nome no Atalaia → nome no Codex
const ICONES = {
	// Ações do Atalaia
	reverter: 'Undo',
	vandalismo: 'Error',
	boafe: 'HeartOutline',
	avisar: 'UserTalk',
	notificar: 'Flag',
	patrulhar: 'Check',
	agradecer: 'Heart',
	ignorar: 'EyeClosed',
	proxima: 'Next',
	anterior: 'Previous',
	pausar: 'Pause',
	continuar: 'Play',
	pagina: 'Article',
	historico: 'History',
	contribuicoes: 'UserContributions',
	externo: 'LinkExternal',
	editar: 'Edit',
	// Interface
	marca: 'Eye',
	preferencias: 'Settings',
	filtro: 'Funnel',
	recarregar: 'Reload',
	personalizar: 'Configure',
	fechar: 'Close',
	subir: 'ArrowUp',
	descer: 'ArrowDown',
	tela: 'Fullscreen',
	ip: 'UserAnonymous',
	temporario: 'UserTemporary',
	novato: 'UserAdd',
	alerta: 'Alert',
	nova: 'ArticleAdd',
	robo: 'Robot',
	usuario: 'UserAvatar',
	'reverter-avisar': 'EditUndo',
	bloquear: 'UserBlocked',
	aprovar: 'CheckAll',
	'boas-vindas': 'Sticker',
	eliminacao: 'ArticleNotFound',
	demo: 'LabFlask',
	global: 'Globe',
	blocos: 'ViewDetails',
	arrastar: 'Draggable',
	recolher: 'Collapse',
	expandir: 'Expand',
	adicionar: 'Add',
	filtrar: 'Funnel',
	tema: 'HalfBright',
	voltar: 'ArrowPrevious',
	// Filtros de edições (Atalaia-filtros.js)
	filtros: 'SearchRegularExpression',
	fixar: 'PushPin',
	som: 'VolumeUp',
	destacar: 'Highlight',
	// Módulos do Ronda (ronda-<id>; ronda-admin-<id> para as ações administrativas)
	'ronda-reverter': 'Undo',
	'ronda-avisar': 'UserTalk',
	'ronda-info': 'InfoFilled',
	'ronda-listar': 'ListBullet',
	'ronda-manutencao': 'Tag',
	'ronda-eliminacao': 'ArticleNotFound',
	'ronda-mover': 'Move',
	'ronda-redirecionar': 'ArticleRedirect',
	'ronda-esboco': 'Sandbox',
	'ronda-fusao': 'Merge',
	'ronda-busca': 'Search',
	'ronda-petscan': 'Database',
	'ronda-pedido': 'SpeechBubbleAlert',
	'ronda-naoassinou': 'Signature',
	'ronda-admin-eliminacao': 'Trash',
	'ronda-admin-desligar': 'UnLink',
	'ronda-admin-protecao': 'Lock',
	'ronda-admin-bloqueio': 'UserBlocked',
	'ronda-admin-restaurar': 'Restore',
	'ronda-admin-lote': 'CheckAll',
	'ronda-atalaia': 'Eye',
	ronda: 'Puzzle'
};

if ( !fs.existsSync( fonte ) ) {
	console.error( 'Não encontrei ' + fonte + '.\nRode antes: npm install --no-save @wikimedia/codex-icons' );
	process.exit( 1 );
}

const json = JSON.parse( fs.readFileSync( fonte, 'utf8' ) );
const versao = ( () => {
	try {
		return JSON.parse( fs.readFileSync( path.join( path.dirname( fonte ), '..', 'package.json' ), 'utf8' ) ).version;
	} catch ( e ) {
		return '?';
	}
} )();

/** Ícone do Codex: texto, { ltr, shouldFlip } ou { langCodeMap, default } */
function caminho( nome ) {
	const v = json[ 'cdxIcon' + nome ];

	if ( !v ) {
		throw new Error( 'ícone inexistente no Codex: ' + nome );
	}
	return typeof v === 'string' ? v : ( v.ltr || v.default );
}

const linhas = Object.keys( ICONES ).map( ( k ) => '\t' + JSON.stringify( k ) + ': ' + JSON.stringify( caminho( ICONES[ k ] ) ) );

const saida = `/**
 * Atalaia — ícones
 *
 * GERADO por ferramentas/gerar-icones.js a partir do @wikimedia/codex-icons ${ versao }
 * (licença MIT, Wikimedia Foundation; veja CREDITOS.md). Não edite à mão.
 *
 * atalaia.icones[ nome ] é o conteúdo de um <svg viewBox="0 0 20 20">;
 * atalaia.icone( nome ) devolve o elemento pronto.
 */
/* global $ */
( function ( atalaia ) {
'use strict';

atalaia.icones = {
${ linhas.join( ',\n' ) }
};

}( window.atalaia ) );
`;

fs.writeFileSync( path.join( root, 'src', 'Atalaia-icones.js' ), saida );
console.log( 'src/Atalaia-icones.js gerado (' + linhas.length + ' ícones, codex-icons ' + versao + ')' );
