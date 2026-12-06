'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar, rc } = require( './ambiente.js' );

const APP = 'Especial:Página_em_branco/Atalaia';

function varias() {
	return [
		rc( { rcid: 1, revid: 101, title: 'Brasil' } ),
		rc( { rcid: 2, revid: 201, old_revid: 200, title: 'Portugal', user: 'Novato', anon: false,
			oresscores: { damaging: { true: 0.3 }, goodfaith: { true: 0.9 } } } ),
		rc( { rcid: 3, revid: 301, old_revid: 0, type: 'new', title: '<b>Página nova</b>', user: '~2026-1-1', anon: true,
			oresscores: { damaging: { true: 0.6 }, goodfaith: { true: 0.5 } } } )
	];
}

test( 'só monta a tela em Especial:Página em branco/Atalaia', async () => {
	const fora = criar();

	await fora.A.iniciar();
	assert.strictEqual( fora.$( '.atalaia' ).length, 0 );
	assert.ok( !fora.A.ehPaginaApp() );

	const amb = criar( { pagina: APP, rc: varias() } );

	await amb.iniciar();
	assert.ok( amb.A.ehPaginaApp() );
	assert.strictEqual( amb.$( '#atalaia' ).length, 1 );
	assert.strictEqual( amb.$( '#firstHeading' ).text(), 'Atalaia — mudanças recentes' );
	assert.ok( amb.w.document.documentElement.classList.contains( 'atalaia-tela-cheia' ) );
	// A consulta pediu as mudanças recentes com o ORES e o estado de patrulha
	const q = amb.consultas.find( ( p ) => p.list === 'recentchanges' );

	assert.match( q.rcprop, /oresscores/ );
	assert.strictEqual( q.rcshow, '!bot|!patrolled' );
} );

test( 'fila ordenada pela pontuação; a mais suspeita abre sozinha, com o diff', async () => {
	const amb = criar( { pagina: APP, rc: varias() } );
	const { $ } = amb;

	await amb.iniciar();
	const app = amb.A.app;

	assert.strictEqual( app.atual.pagina, 'Brasil' );
	// A edição aberta fica no topo, marcada; as outras duas vêm da mais suspeita para a menos
	assert.deepStrictEqual( JSON.parse( JSON.stringify( $( '.atalaia-entrada-pagina' ).map( function () {
		return $( this ).text();
	} ).get() ) ), [ 'Brasil', '<b>Página nova</b>', 'Portugal' ] );
	assert.ok( $( '.atalaia-entrada' ).first().hasClass( 'atalaia-entrada-atual' ) );
	assert.ok( $( '.atalaia-entrada' ).first().hasClass( 'atalaia-risco-alto' ) );
	// Duas linhas: a página; o usuário · bytes · hora
	assert.match( $( '.atalaia-entrada-sub' ).eq( 2 ).text(), /^Novato·−100·\d\d:\d\d$/ );
	assert.strictEqual( $( '.atalaia-diff td.diff-addedline' ).text(), 'depois' );
	assert.match( $( '.atalaia-cabecalho' ).text(), /200\.1\.2\.3/ );
	assert.strictEqual( $( '.atalaia-vivo' ).text(), 'Ao vivo' );
	assert.strictEqual( $( '.atalaia-contagem' ).text(), '2' );
	assert.match( $( '.atalaia-rodape' ).text(), /2 na fila.*1 analisadas.*0 revertidas.*0 avisos/ );
	// Diff lado a lado por padrão; "Unificado" pede o diff inline e fica salvo
	assert.strictEqual( $( '.atalaia-diff table.diff-type-table' ).length, 1 );
	$( '.atalaia-segmentos button[data-estilo=unificado]' ).trigger( 'click' );
	await amb.ate( () => $( '.atalaia-diff table.diff-type-inline' ).length > 0 );
	assert.strictEqual( amb.consultas.filter( ( q ) => q.action === 'compare' ).pop().difftype, 'inline' );
	assert.strictEqual( JSON.parse( amb.salvas.pop()[ 1 ] ).diff.estilo, 'unificado' );
	$( '.atalaia-segmentos button[data-estilo=lado]' ).trigger( 'click' );
	await amb.ate( () => $( '.atalaia-diff table.diff-type-table' ).length > 0 );

	// Títulos e nomes entram como texto, nunca como HTML
	assert.strictEqual( $( '.atalaia-lista b' ).length, 0 );

	// Próxima: a página nova mostra o texto da primeira versão
	app.proxima();
	await amb.ate( () => $( '.atalaia-novo' ).length > 0 );
	assert.strictEqual( app.atual.pagina, '<b>Página nova</b>' );
	assert.strictEqual( $( '.atalaia-cab-titulo' ).text(), '<b>Página nova</b>' );
	assert.strictEqual( $( '.atalaia-novo' ).length, 1 );
	// Reverter não vale para páginas novas
	assert.ok( $( '.atalaia-botao-reverter' ).prop( 'disabled' ) );

	// Anterior volta pelo histórico
	app.anterior();
	assert.strictEqual( app.atual.pagina, 'Brasil' );
	app.proxima();
	assert.strictEqual( app.atual.pagina, '<b>Página nova</b>' );
	app.proxima();
	assert.strictEqual( app.atual.pagina, 'Portugal' );
	app.proxima();
	assert.strictEqual( app.atual, null );
	assert.ok( $( '.atalaia-vazio' ).css( 'display' ) !== 'none' );
} );

test( 'atalhos de teclado (fora de campos de texto) e ações da barra', async () => {
	const amb = criar( { pagina: APP, rc: varias(), rights: [ 'edit', 'patrol' ], atalaiaConfig: { avisos: { aposVandalismo: 'nunca' } } } );
	const { $ } = amb;

	await amb.iniciar();
	// Sem o direito rollback, desfaz
	amb.tecla( 'r' );
	await amb.ate( () => amb.calls.some( ( c ) => c.action === 'patrol' ) );
	assert.strictEqual( amb.calls[ 0 ].action, 'edit' );
	assert.strictEqual( amb.calls[ 0 ].undo, 101 );
	// Depois de reverter, vai para a próxima e marca como patrulhada (undo não patrulha sozinho)
	assert.ok( amb.calls.some( ( c ) => c.action === 'patrol' && c.revid === 101 ) );
	assert.strictEqual( amb.A.app.atual.pagina, '<b>Página nova</b>' );

	// Numa caixa de texto, a tecla não vale
	const n = amb.calls.length;
	const $campo = $( '<input type="text">' ).appendTo( 'body' );

	amb.tecla( 'r', $campo[ 0 ] );
	await amb.esperar( 10 );
	assert.strictEqual( amb.calls.length, n );

	// Espaço pausa a fila
	amb.tecla( 'z' );
	assert.strictEqual( amb.A.app.consulta.pausada, true );
	assert.strictEqual( $( '.atalaia-vivo' ).text(), 'Pausado' );
	amb.tecla( 'z' );
	assert.strictEqual( amb.A.app.consulta.pausada, false );

	// Clique no ícone de contribuições abre em outra aba
	$( '.atalaia-botao-contribuicoes' ).trigger( 'click' );
	assert.match( amb.abertas.pop(), /Special%3AContributions%2F~2026-1-1/ );
} );

test( 'ignorar usuário: vai para a lista branca salva e sai da fila', async () => {
	const amb = criar( { pagina: APP, rc: varias() } );

	await amb.iniciar();
	amb.A.app.executar( amb.A.acao( 'ignorar' ) );
	assert.deepStrictEqual( JSON.parse( JSON.stringify( amb.A.config.listaBranca ) ), [ '200.1.2.3' ] );
	assert.deepStrictEqual( JSON.parse( amb.salvas.pop()[ 1 ] ).listaBranca, [ '200.1.2.3' ] );
	assert.notStrictEqual( amb.A.app.atual.usuario, '200.1.2.3' );
} );

test( 'personalizar: ordem, itens escondidos, rótulos e teclas ficam salvos', async () => {
	const amb = criar( { pagina: APP, rc: varias() } );
	const { $ } = amb;

	await amb.iniciar();
	amb.A.app.personalizar();
	const $linhas = amb.dialogo().find( 'tbody tr' );

	assert.strictEqual( $linhas.first().data( 'id' ), 'reverter-vandalismo' );
	// Esconde "agradecer", sobe "avisar" e troca a tecla de "reverter"
	$linhas.filter( ( i, tr ) => $( tr ).data( 'id' ) === 'agradecer' ).find( '.atalaia-ativo' ).prop( 'checked', false );
	$linhas.filter( ( i, tr ) => $( tr ).data( 'id' ) === 'avisar' ).find( '.atalaia-mover span' ).first().trigger( 'click' );
	const $tecla = $linhas.filter( ( i, tr ) => $( tr ).data( 'id' ) === 'reverter' ).find( '.atalaia-tecla' );

	$tecla.trigger( $.Event( 'keydown', { key: 'X' } ) );
	amb.dialogo().find( 'input[type=checkbox]' ).first().prop( 'checked', true ); // rótulos
	amb.botao( 'Salvar' ).trigger( 'click' );

	const salvo = JSON.parse( amb.salvas.pop()[ 1 ] );

	assert.strictEqual( salvo.barra.rotulos, true );
	assert.strictEqual( salvo.atalhos.reverter, 'x' );
	assert.deepStrictEqual( salvo.barra.itens.slice( 0, 5 ).map( ( i ) => i.id ), [ 'reverter-vandalismo', 'reverter-avisar', 'reverter', 'avisar', 'reverter-bf' ] );
	assert.strictEqual( salvo.barra.itens.find( ( i ) => i.id === 'agradecer' ).ativo, false );
	assert.strictEqual( $( '.atalaia-botao-agradecer' ).length, 0 );
	assert.strictEqual( $( '.atalaia-botao-rotulo' ).first().text(), 'Reverter vandalismo e avisar' );
	assert.match( $( '.atalaia-botao-reverter' ).attr( 'title' ), /^Reverter \(X\)/ );

	// A tecla antiga não faz nada; a nova reverte (desfazendo: o modo normal não usa rollback)
	amb.tecla( 'r' );
	await amb.esperar( 20 );
	assert.strictEqual( amb.calls.length, 0 );
	amb.tecla( 'x' );
	await amb.ate( () => amb.calls.length > 0 );
	assert.strictEqual( amb.calls[ 0 ].action, 'edit' );
	assert.strictEqual( amb.calls[ 0 ].undo, 101 );
} );

test( 'edição de outra pessoa na página aberta: aviso de desatualizada', async () => {
	let rodada = 0;
	const amb = criar( {
		pagina: APP,
		rc: () => ( ++rodada === 1 ? [ rc() ] : [ rc( { rcid: 9, revid: 102, old_revid: 101, user: 'Reversor', anon: false, tags: [ 'mw-rollback' ] } ) ] )
	} );

	await amb.iniciar();
	amb.A.app.consulta.ciclo();
	await amb.ate( () => /Reversor editou/.test( amb.$( '.atalaia-status' ).text() ) );
	assert.strictEqual( amb.A.app.atual.desatualizado, 'Reversor' );
	assert.match( amb.$( '.atalaia-status' ).text(), /Reversor editou a página depois desta edição/ );
} );

test( 'preferências gerais e editor de fila (pontuação mínima por fila)', async () => {
	const amb = criar( { pagina: APP, rc: varias() } );

	await amb.iniciar();
	assert.strictEqual( amb.A.app.fila.tamanho(), 2 );
	amb.A.app.preferencias();
	amb.dialogo().find( '.atalaia-linha' ).filter( function () {
		return /Segundos entre as consultas/.test( amb.$( this ).text() );
	} ).find( 'input' ).val( '20' );
	amb.botao( 'Salvar' ).trigger( 'click' );
	assert.strictEqual( amb.A.config.fila.intervalo, 20 );

	amb.A.app.editarFila( 'recentes' );
	amb.dialogo().find( '[data-campo=minimo]' ).val( '80' );
	amb.dialogo().find( '[data-campo=gruposExcluir]' ).val( 'autoreviewer, sysop' );
	amb.botao( 'Salvar' ).trigger( 'click' );
	const salvo = JSON.parse( amb.salvas.pop()[ 1 ] );
	const recentes = salvo.filas.find( ( f ) => f.id === 'recentes' );

	assert.strictEqual( recentes.minimo, 80 );
	assert.deepStrictEqual( recentes.gruposExcluir, [ 'autoreviewer', 'sysop' ] );
	assert.strictEqual( amb.A.app.filaAtual().def.minimo, 80 );
	assert.strictEqual( amb.A.app.fila.opts.minimo, 80 );
} );

test( 'tema: automático segue o modo escuro da wiki; o botão alterna e fica guardado', async () => {
	const amb = criar( { pagina: APP, rc: [ rc() ] } );
	const html = amb.w.document.documentElement;

	html.classList.add( 'skin-theme-clientpref-night' );
	await amb.iniciar();
	assert.strictEqual( html.getAttribute( 'data-atalaia-tema' ), 'escuro' );
	const $tema = amb.$( '.atalaia-botao-topo' ).filter( ( i, e ) => /^Tema:/.test( e.getAttribute( 'title' ) ) );

	$tema.trigger( 'click' ); // auto → claro
	assert.strictEqual( html.getAttribute( 'data-atalaia-tema' ), 'claro' );
	assert.strictEqual( amb.w.localStorage.getItem( 'atalaia-tema' ), 'claro' );
	$tema.trigger( 'click' ); // claro → escuro
	assert.strictEqual( html.getAttribute( 'data-atalaia-tema' ), 'escuro' );
	assert.match( $tema.attr( 'title' ), /escuro/ );
} );
