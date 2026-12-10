/**
 * Lista única dos arquivos do Atalaia, na ordem em que o carregador os executa.
 * As ferramentas e os testes usam esta lista; o carregador (src/Atalaia-loader.js)
 * tem a sua cópia, conferida por `npm run verificar`.
 */
'use strict';

module.exports = {
	js: [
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
	css: [ 'Atalaia.css' ],
	descricoes: {
		'Atalaia-loader.js': 'Atalaia — carregador',
		'Atalaia-mensagens.js': 'Atalaia — mensagens de interface',
		'Atalaia-core.js': 'Atalaia — núcleo (configuração, preferências, API, simulação)',
		'Atalaia-icones.js': 'Atalaia — ícones (Codex, licença MIT)',
		'Atalaia-catalogo.js': 'Atalaia — catálogos (avisos, filtros, ações e atalhos)',
		'Atalaia-fila.js': 'Atalaia — fila de edições (mudanças recentes, pontuação, ordenação)',
		'Atalaia-filtros.js': 'Atalaia — filtros de edições (expressões regulares: ocultar, destacar, fixar, som, notificação)',
		'Atalaia-acoes.js': 'Atalaia — ações (reverter, avisar, notificar, patrulhar, agradecer)',
		'Atalaia-interface.js': 'Atalaia — tela (filas, diff, barra de ações, preferências)',
		'Atalaia-blocos.js': 'Atalaia — blocos da direita (usuário, pontuação, página, contribuições, sessão)',
		'Atalaia-demo.js': 'Atalaia — modo de demonstração (wiki de mentira, em memória)',
		'Atalaia-ronda.js': 'Atalaia — integração com o Ronda',
		'Atalaia.css': 'Atalaia — estilo'
	},
	dependencias: [
		'jquery.ui',
		'mediawiki.api',
		'mediawiki.util',
		'mediawiki.user',
		'mediawiki.storage',
		'mediawiki.notification',
		'mediawiki.diff.styles'
	]
};
