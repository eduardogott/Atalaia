'use strict';

/*
 * Conferência ao abrir, edições compactadas, avisos de WP:AU com "Reverter e avisar",
 * boas-vindas no primeiro aviso, sugestão de bloqueio, patrulha positiva, várias filas
 * e os blocos da direita (usuário, pontuação, página, contribuições, sessão).
 */
const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar, rc } = require( './ambiente.js' );

const APP = 'Especial:Página_em_branco/Atalaia';
const json = ( v ) => JSON.parse( JSON.stringify( v ) );

test( 'conferir: superada, apagada e compactação das edições seguidas', () => {
	const amb = criar();
	const F = amb.A.fila;
	const it = F.normalizar( rc( { revid: 102, old_revid: 101 } ) );

	assert.strictEqual( F.conferir( it, [] ).estado, 'apagada' );
	assert.deepStrictEqual( json( F.conferir( it, [ { revid: 103, user: 'Reversor' }, { revid: 102, user: '200.1.2.3' } ] ) ).estado, 'superada' );
	// Três edições seguidas do mesmo IP (uma anterior à fila e uma posterior): o diff cobre todas
	const r = F.conferir( it, [
		{ revid: 104, user: '200.1.2.3', size: 700 },
		{ revid: 102, user: '200.1.2.3', size: 800 },
		{ revid: 101, user: '200.1.2.3', size: 900 },
		{ revid: 100, user: 'Fulano', size: 1000 }
	] );

	assert.strictEqual( r.estado, 'atual' );
	assert.strictEqual( r.item.revid, 104 );
	assert.strictEqual( r.item.oldRevid, 100 );
	assert.strictEqual( r.item.contagem, 3 );
	assert.strictEqual( r.item.delta, -300 );
	assert.deepStrictEqual( json( r.item.revids ), [ 101, 102, 104 ] );
} );

test( 'filtros finos da fila: grupos, edições, ORES, bytes, etiquetas e título', () => {
	const amb = criar();
	const F = amb.A.fila;
	const conta = F.normalizar( rc( { user: 'Fulano', anon: false, tags: [ 'mw-replace' ] } ) );
	const ip = F.normalizar( rc() );
	const info = { editcount: 800, groups: [ '*', 'user', 'autoconfirmed', 'extendedconfirmed' ], registration: '2020-01-01T00:00:00Z' };
	const o = { eu: 'Eu', agora: Date.parse( '2026-12-01T00:00:00Z' ) };

	assert.ok( F.passa( conta, info, { gruposIncluir: [ 'extendedconfirmed' ] }, o ) );
	assert.ok( !F.passa( ip, null, { gruposIncluir: [ 'extendedconfirmed' ] }, o ) );
	assert.ok( F.passa( ip, null, { gruposIncluir: '*' }, o ) );
	assert.ok( !F.passa( conta, info, { gruposExcluir: 'autoconfirmed' }, o ) );
	assert.ok( !F.passa( conta, info, { edicoesMax: 100 }, o ) );
	assert.ok( !F.passa( conta, info, { idadeMax: 30 }, o ) );
	assert.ok( F.passa( ip, null, { oresMin: 80 }, o ) );
	assert.ok( !F.passa( ip, null, { oresMin: 95 }, o ) );
	assert.ok( !F.passa( ip, null, { deltaMin: 0 }, o ) );
	assert.ok( F.passa( conta, info, { etiquetasIncluir: [ 'mw-replace' ] }, o ) );
	assert.ok( !F.passa( conta, info, { etiquetasExcluir: 'mw-replace' }, o ) );
	assert.ok( !F.passa( ip, null, { tituloExcluir: '^Bra' }, o ) );
	assert.ok( F.passa( ip, null, { tituloIncluir: 'sil$' }, o ) );

	// Páginas vigiadas usam list=watchlist e patrulham pelo número da versão
	const p = F.parametros( { fonte: 'vigiadas', dominios: [], naoPatrulhadas: true, excluirAutopatrulhadas: true }, { patrol: true, eu: 'Eu' } );

	assert.strictEqual( p.list, 'watchlist' );
	assert.strictEqual( p.wlshow, '!bot|!patrolled|!autopatrolled' );
	assert.match( p.wlprop, /patrol/ );
} );

test( 'ao abrir: edição já superada é pulada; a atual vira um diff das edições seguidas', async () => {
	const amb = criar( {
		pagina: APP,
		rc: [ rc( { title: 'Brasil' } ), rc( { rcid: 2, revid: 201, old_revid: 200, title: 'Lisboa', user: '200.9.9.9',
			oresscores: { damaging: { true: 0.5 }, goodfaith: { true: 0.5 } } } ) ],
		historicos: {
			// Alguém já reverteu "Brasil"
			Brasil: [ { revid: 102, user: 'Reversor' }, { revid: 101, user: '200.1.2.3' } ],
			// Em "Lisboa", o IP fez duas edições seguidas
			Lisboa: [ { revid: 201, user: '200.9.9.9', size: 50 }, { revid: 199, user: '200.9.9.9', size: 80 }, { revid: 150, user: 'Fulano', size: 100 } ]
		}
	} );

	await amb.iniciar();
	await amb.ate( () => amb.A.app.atual && amb.A.app.atual.pagina === 'Lisboa' && amb.$( '.atalaia-diff table' ).length );
	const it = amb.A.app.atual;

	assert.strictEqual( amb.A.app.contas.puladas, 1 );
	assert.ok( amb.notificacoes.some( ( n ) => /Pulada: Reversor já editou "Brasil"/.test( n ) ) );
	assert.strictEqual( it.oldRevid, 150 );
	assert.strictEqual( it.contagem, 2 );
	const cmp = amb.consultas.filter( ( q ) => q.action === 'compare' ).pop();

	assert.strictEqual( cmp.fromrev, 150 );
	assert.strictEqual( cmp.torev, 201 );
	assert.match( amb.$( '.atalaia-cabecalho' ).text(), /2 edições seguidas/ );
} );

test( 'Reverter e avisar: menu com os avisos de WP:AU; tecla 2 escolhe o segundo', async () => {
	const amb = criar( { pagina: APP, rc: [ rc() ], rights: [ 'edit', 'rollback' ] } );

	await amb.iniciar();
	amb.tecla( 'e' );
	const $menu = amb.$( '.atalaia-menu' );

	assert.strictEqual( $menu.length, 1 );
	assert.strictEqual( $menu.find( '[data-tecla=1] span' ).text(), 'Vandalismo' );
	assert.strictEqual( $menu.find( '[data-tecla=2] span' ).text(), 'Testes de edição' );
	await amb.esperar( 5 );
	amb.tecla( '2' );
	await amb.ate( () => amb.calls.length >= 2 );
	const [ rev, aviso ] = amb.calls;

	// Testes: má-fé evidente, reversão rápida; aviso de nível 1 com as boas-vindas (discussão inexistente)
	assert.strictEqual( rev.action, 'rollback' );
	assert.match( rev.summary, /^Revertidas edições de \[\[Special:Contribs\/200\.1\.2\.3\|200\.1\.2\.3\]\] \(testes de edição\)/ );
	assert.strictEqual( aviso.appendtext.split( '\n\n' )[ 0 ], '{{subst:bv}}' );
	assert.match( aviso.appendtext, /\{\{subst:Av-teste\|1\|Brasil\}\} ~~~~ <!-- ronda-aviso:teste:1:/ );
	assert.match( aviso.summary, /^Bem-vindo \+ Aviso sobre testes/ );
	assert.strictEqual( amb.$( '.atalaia-menu' ).length, 0 );
} );

test( 'sugestão de bloqueio com o direito: Bloquear abre o diálogo, bloqueia e notifica com "b"', async () => {
	const amb = criar( {
		pagina: APP, rc: [ rc() ], rights: [ 'edit', 'rollback', 'block' ],
		config: { wgUserGroups: [ '*', 'user', 'sysop' ] },
		discussoes: { 'Usuário(a) Discussão:200.1.2.3': { texto: '<!-- ronda-aviso:remocao:3:2026-11-30 -->', revisoes: [] } }
	} );

	await amb.iniciar();
	await amb.A.operacoes.discussao( '200.1.2.3' );
	amb.A.app.executar( amb.A.acao( 'avisar' ) );
	await amb.ate( () => amb.dialogo().find( 'select' ).length && !/Carregando/.test( amb.dialogo().text() ) );
	amb.botao( 'Avisar' ).trigger( 'click' );
	assert.strictEqual( amb.dialogo().find( '.ui-dialog-title' ).text(), '200.1.2.3 já recebeu o último aviso' );
	amb.botao( 'Bloquear' ).trigger( 'click' );
	assert.strictEqual( amb.dialogo().find( '.ui-dialog-title' ).text(), 'Bloquear 200.1.2.3' );
	// IP: sem "indefinidamente"; padrão de 31 horas
	assert.strictEqual( amb.dialogo().find( 'option[value=infinite]' ).length, 0 );
	amb.botao( 'Bloquear' ).trigger( 'click' );
	await amb.ate( () => amb.calls.length >= 2 );
	const [ bloqueio, nota ] = amb.calls;

	assert.strictEqual( bloqueio.action, 'block' );
	assert.strictEqual( bloqueio.user, '200.1.2.3' );
	assert.strictEqual( bloqueio.expiry, '31 hours' );
	assert.strictEqual( nota.title, 'Usuário(a) Discussão:200.1.2.3' );
	assert.match( nota.appendtext, /\{\{subst:Aviso-vandalismo\|b\|Brasil\|tempo=31 horas\}\}/ );
} );

test( 'reversor (block sem ser administrador): até 24 horas e não bloqueia contas confirmadas', async () => {
	const amb = criar( { pagina: APP, rc: [ rc() ], rights: [ 'edit', 'rollback', 'block' ] } );

	await amb.iniciar();
	amb.A.dialogos.bloqueio( amb.A.app.atual, amb.A.app, null );
	const valores = amb.dialogo().find( 'option' ).map( function () {
		return this.value;
	} ).get();

	assert.deepStrictEqual( json( valores ), [ '1 hour', '2 hours', '6 hours', '12 hours', '24 hours' ] );
	assert.ok( amb.dialogo().find( 'input[type=text]' ).prop( 'readonly' ) );
} );

test( 'boa edição: patrulha e agradece, e vai para a próxima', async () => {
	const amb = criar( { pagina: APP, rights: [ 'edit', 'patrol' ],
		rc: [ rc( { user: 'Fulano', anon: false } ), rc( { rcid: 2, revid: 201, old_revid: 200, title: 'Lisboa', oresscores: undefined } ) ] } );

	await amb.iniciar();
	assert.strictEqual( amb.A.app.atual.pagina, 'Brasil' );
	amb.tecla( 'a' );
	await amb.ate( () => amb.calls.length >= 2 && amb.A.app.atual && amb.A.app.atual.pagina === 'Lisboa' );
	assert.ok( amb.calls.some( ( c ) => c.action === 'patrol' && c.revid === 101 ) );
	assert.ok( amb.calls.some( ( c ) => c.action === 'thank' && c.rev === 101 ) );
} );

test( 'várias filas: abas com contagem, troca e fila nova', async () => {
	const amb = criar( { pagina: APP, rc: [ rc() ] } );
	const { $ } = amb;

	await amb.iniciar();
	const nomes = $( '.atalaia-aba-nome' ).map( function () {
		return $( this ).text();
	} ).get();

	assert.deepStrictEqual( json( nomes ), [ 'Mudanças recentes', 'Novatos', 'Páginas novas', 'Páginas vigiadas' ] );
	assert.ok( $( '.atalaia-aba' ).first().hasClass( 'atalaia-aba-ativa' ) );
	// Cada fila consulta com os próprios filtros
	assert.ok( amb.consultas.some( ( q ) => q.list === 'watchlist' ) );
	assert.ok( amb.consultas.some( ( q ) => q.list === 'recentchanges' && q.rctype === 'new' ) );

	$( '.atalaia-aba' ).eq( 2 ).trigger( 'click' );
	assert.strictEqual( amb.A.app.ativa, 'novas' );
	assert.strictEqual( JSON.parse( amb.salvas.pop()[ 1 ] ).filaAtiva, 'novas' );

	$( '.atalaia-aba-nova' ).trigger( 'click' );
	amb.dialogo().find( '[data-campo=nome]' ).val( 'Só contas novas' );
	amb.dialogo().find( '[data-campo=edicoesMax]' ).val( '20' );
	amb.botao( 'Salvar' ).trigger( 'click' );
	const salvo = JSON.parse( amb.salvas.pop()[ 1 ] );

	assert.strictEqual( salvo.filas.length, 5 );
	assert.strictEqual( salvo.filas[ 4 ].nome, 'Só contas novas' );
	assert.strictEqual( salvo.filas[ 4 ].edicoesMax, 20 );
	assert.strictEqual( amb.A.app.ativa, salvo.filas[ 4 ].id );
	assert.strictEqual( $( '.atalaia-aba' ).length, 6 ); // 5 filas e o "+"
} );

test( 'blocos: usuário (bloqueios, revertidas, filtros, avisos) entra na pontuação', async () => {
	const amb = criar( {
		pagina: APP, rc: [ rc() ],
		perfis: { '200.1.2.3': {
			logevents: [ { type: 'block', action: 'block', timestamp: new Date( Date.now() - 20.5 * 864e5 ).toISOString(), params: { duration: '31 hours' } } ],
			usercontribs: [ 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 ].map( ( n ) => ( { revid: n, title: 'P' + n, timestamp: '2026-11-20T00:00:00Z',
				tags: n <= 6 ? [ 'mw-reverted' ] : [] } ) ),
			abuselog: [ { timestamp: new Date().toISOString() }, { timestamp: new Date().toISOString() } ]
		} },
		discussoes: { 'Usuário(a) Discussão:200.1.2.3': { texto: '', revisoes: [ { timestamp: new Date().toISOString(), comment: 'Segundo aviso sobre vandalismo', user: 'Patrulheiro' } ] } }
	} );
	const { $ } = amb;

	await amb.iniciar();
	await amb.ate( () => amb.A.perfis[ '200.1.2.3' ] && /60%/.test( $( '.atalaia-bloco[data-id=usuario]' ).text() ) );
	const usuario = $( '.atalaia-bloco[data-id=usuario]' ).text();

	assert.match( usuario, /6 de 10 \(60%\)/ );
	assert.match( usuario, /último em/ );
	assert.match( usuario, /Vandalismo/ );
	// Pontuação: bloqueio anterior há 20 dias (25), 60% revertidas (24) e 2 filtros (6) somam ao resto
	const det = amb.A.app.atual.detalhes.map( ( d ) => d.texto + '=' + d.pontos ).join( ' | ' );

	assert.match( det, /bloqueado há 20 dias=25/ );
	assert.match( det, /60% das últimas edições revertidas=24/ );
	assert.match( det, /2 registros no filtro de abusos \(30 dias\)=6/ );
	assert.match( $( '.atalaia-bloco[data-id=pontuacao]' ).text(), /Total/ );
	assert.match( $( '.atalaia-bloco[data-id=pagina]' ).text(), /Últimas edições/ );
} );

test( 'blocos: sessão registra e desfaz; fechar e reabrir pelo menu fica salvo', async () => {
	const amb = criar( { pagina: APP, rc: [ rc() ], rights: [ 'edit' ], atalaiaConfig: { avisos: { aposVandalismo: 'nunca' } },
		onPost: ( p ) => ( p.action === 'edit' && p.undo === 101 ? { edit: { result: 'Success', newrevid: 555 } } : undefined ) } );
	const { $ } = amb;

	await amb.iniciar();
	amb.tecla( 'r' );
	await amb.ate( () => /Reverteu 200\.1\.2\.3 em Brasil/.test( $( '.atalaia-bloco[data-id=sessao]' ).text() ) );
	$( '.atalaia-bloco[data-id=sessao] .atalaia-bloco-acao' ).first().trigger( 'click' );
	await amb.ate( () => amb.calls.some( ( c ) => c.undo === 555 ) );
	const desfeito = amb.calls.find( ( c ) => c.undo === 555 );

	assert.strictEqual( desfeito.title, 'Brasil' );
	assert.match( desfeito.summary, /^Desfeita uma edição feita pelo Atalaia/ );

	// Fechar o bloco Página
	$( '.atalaia-bloco[data-id=pagina] .atalaia-bloco-botao' ).last().trigger( 'click' );
	assert.strictEqual( $( '.atalaia-bloco[data-id=pagina]' ).length, 0 );
	assert.strictEqual( amb.A.config.blocos.find( ( b ) => b.id === 'pagina' ).aberto, false );
	// Reabrir pelo menu Blocos
	amb.A.blocos.menu( amb.A.app );
	$( '.atalaia-menu-blocos label' ).filter( function () {
		return $( this ).text() === 'Página';
	} ).find( 'input' ).prop( 'checked', true ).trigger( 'change' );
	assert.strictEqual( $( '.atalaia-bloco[data-id=pagina]' ).length, 1 );
	// Mudar a ordem (como o arrastar faz)
	amb.A.blocos.mover( amb.A.app, 'sessao', 'usuario', true );
	assert.strictEqual( $( '.atalaia-coluna-direita > .atalaia-bloco' ).first().attr( 'data-id' ), 'sessao' );
	await amb.esperar( 700 );
	let salvos = JSON.parse( amb.salvas.pop()[ 1 ] ).blocos;
	assert.deepStrictEqual( salvos.filter( ( b ) => b.coluna === 'direita' )[ 0 ].id, 'sessao' );

	// A Fila também é um bloco: vai para a direita, e o Usuário para a esquerda
	assert.strictEqual( $( '.atalaia-coluna-esquerda > .atalaia-bloco' ).first().attr( 'data-id' ), 'fila' );
	amb.A.blocos.moverParaColuna( amb.A.app, 'fila', 'direita' );
	amb.A.blocos.moverParaColuna( amb.A.app, 'usuario', 'esquerda' );
	assert.strictEqual( $( '.atalaia-coluna-direita > .atalaia-bloco[data-id=fila] .atalaia-lista' ).length, 1 );
	assert.strictEqual( $( '.atalaia-coluna-esquerda > .atalaia-bloco' ).map( function () {
		return $( this ).attr( 'data-id' );
	} ).get().join( ' ' ), 'usuario' );
	// A lista segue viva depois de mudar de coluna
	amb.A.app.renderLista();
	assert.ok( $( '.atalaia-bloco[data-id=fila] .atalaia-lista > li' ).length >= 1 );
	await amb.esperar( 700 );
	salvos = JSON.parse( amb.salvas.pop()[ 1 ] ).blocos;
	assert.strictEqual( salvos.find( ( b ) => b.id === 'fila' ).coluna, 'direita' );
	assert.strictEqual( salvos.find( ( b ) => b.id === 'usuario' ).coluna, 'esquerda' );
} );

test( 'reverter conta de confiança pede confirmação; administrador só confirma com outro administrador', async () => {
	const usuarios = { Fulana: { editcount: 9000, groups: [ '*', 'user', 'autoreviewer' ] } };
	const onPost = ( p ) => ( p.action === 'edit' && p.undo ? { edit: { result: 'Success', newrevid: 555 } } : undefined );
	const edicao = rc( { user: 'Fulana', anon: false } );
	let amb = criar( { pagina: APP, rc: [ edicao ], rights: [ 'edit' ], usuarios, onPost, atalaiaConfig: { avisos: { aposVandalismo: 'nunca' } } } );
	let { $ } = amb;

	await amb.iniciar();
	amb.tecla( 'r' );
	await amb.ate( () => /autorrevisor\(a\)/.test( amb.dialogo().text() ) );
	assert.match( amb.dialogo().text(), /Fulana é autorrevisor\(a\)\. Reverter mesmo assim\?/ );
	amb.botao( 'Cancelar' ).trigger( 'click' );
	await amb.esperar( 50 );
	assert.ok( !amb.calls.some( ( c ) => c.action === 'edit' ) );
	amb.tecla( 'r' );
	await amb.ate( () => amb.botao( 'Reverter' ).length );
	amb.botao( 'Reverter' ).trigger( 'click' );
	await amb.ate( () => amb.calls.some( ( c ) => c.action === 'edit' && c.undo ) );

	// Administrador revertendo um autorrevisor: sem pergunta
	amb = criar( { pagina: APP, rc: [ edicao ], rights: [ 'edit' ], usuarios, onPost, config: { wgUserGroups: [ '*', 'user', 'sysop' ] },
		atalaiaConfig: { avisos: { aposVandalismo: 'nunca' } } } );
	( { $ } = amb );
	await amb.iniciar();
	amb.tecla( 'r' );
	await amb.ate( () => amb.calls.some( ( c ) => c.action === 'edit' && c.undo ) );
	assert.strictEqual( $( '.ui-dialog' ).length, 0 );
} );

test( 'proteção: conta reversões recentes e sugere o pedido depois de reverter', async () => {
	const agora = Date.now();
	const ts = ( h ) => new Date( agora - h * 36e5 ).toISOString();
	const amb = criar( {
		pagina: APP, rc: [ rc( { timestamp: ts( 0.01 ) } ) ], rights: [ 'edit' ], atalaiaConfig: { avisos: { aposVandalismo: 'nunca' } },
		onPost: ( p ) => ( p.action === 'edit' && p.undo ? { edit: { result: 'Success', newrevid: 555 } } : undefined ),
		historicos: { Brasil: [
			{ revid: 101, user: '200.1.2.3', timestamp: ts( 0.01 ), size: 900, tags: [] },
			{ revid: 100, user: 'Reversora', timestamp: ts( 2 ), size: 1000, tags: [ 'mw-rollback' ] },
			{ revid: 99, user: 'Vândalo', timestamp: ts( 2.1 ), size: 10, tags: [] },
			{ revid: 98, user: 'Outra', timestamp: ts( 5 ), size: 1000, tags: [ 'mw-undo' ] },
			{ revid: 97, user: 'Velha', timestamp: ts( 50 ), size: 1000, tags: [ 'mw-undo' ] }
		] }
	} );
	const P = amb.A.protecao;

	assert.strictEqual( P.reversoesRecentes( [ { timestamp: ts( 1 ), tags: [ 'mw-manual-revert' ] }, { timestamp: ts( 30 ), tags: [ 'mw-undo' ] } ], agora, 24 ), 1 );
	assert.strictEqual( P.protegida( { protection: [ { type: 'move', level: 'sysop' } ] } ), false );
	assert.strictEqual( P.protegida( { protection: [ { type: 'edit', level: 'autoconfirmed' } ] } ), true );

	await amb.iniciar();
	// O bloco Página mostra as 2 reversões das últimas 24 h
	await amb.ate( () => /Reversões\s*2 em 24 h/.test( amb.$( '.atalaia-bloco[data-id=pagina]' ).text() ) );
	amb.tecla( 'r' );
	// Com a sua, são 3: sugere pedir proteção
	await amb.ate( () => amb.notificacoes.some( ( n ) => /Brasil teve 3 reversões nas últimas 24 horas/.test( n ) ) );
	assert.ok( amb.notificacoes.some( ( n ) => /Pedir proteção/.test( n ) ) );
} );

test( 'estatísticas: hoje e 7 dias no rodapé, guardadas no navegador', async () => {
	const amb = criar( { pagina: APP, rc: [ rc() ], rights: [ 'edit' ], atalaiaConfig: { avisos: { aposVandalismo: 'nunca' } },
		onPost: ( p ) => ( p.action === 'edit' && p.undo ? { edit: { result: 'Success', newrevid: 555 } } : undefined ) } );
	const E = amb.A.estatisticas;
	const dias = E.ultimosDias( { '2026-12-01': { a: 3, r: 2, v: 1 } }, new Date( 2026, 11, 2, 12 ).getTime(), 7 );

	assert.strictEqual( dias.length, 7 );
	assert.strictEqual( dias[ 6 ].dia, '2026-12-02' );
	assert.strictEqual( dias[ 5 ].r, 2 );
	assert.strictEqual( dias[ 0 ].r, 0 );

	await amb.iniciar();
	amb.tecla( 'r' );
	await amb.ate( () => amb.calls.some( ( c ) => c.undo ) );
	await amb.ate( () => amb.$( '.atalaia-rodape-estatisticas .atalaia-rodape-r' ).first().text() === '1' );
	const est = E.ler();
	const hoje = Object.keys( est ).pop();

	assert.strictEqual( est[ hoje ].r, 1 );
	assert.ok( est[ hoje ].a >= 1 );
	assert.strictEqual( amb.$( '.atalaia-rodape-barra' ).length, 7 );
} );
