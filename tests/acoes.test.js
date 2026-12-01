'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar, rc } = require( './ambiente.js' );

const DIA = 864e5;
const AGORA = Date.parse( '2026-12-01T12:00:00Z' );

test( 'plano de reversão, como a reversão rápida do Ronda', () => {
	const amb = criar();
	const P = amb.A.reversao.plano;

	assert.strictEqual( P( [], 'X' ).ok, false );
	assert.match( P( [ { revid: 3, user: 'Y' } ], 'X' ).motivo, /última edição é de Y, não de X/ );
	assert.match( P( [ { revid: 3, user: 'X' }, { revid: 2, user: 'X' } ], 'X' ).motivo, /todas as edições/ );
	const p = P( [ { revid: 3, user: 'X' }, { revid: 2, user: 'X' }, { revid: 1, user: 'Bom' } ], 'X' );

	assert.strictEqual( p.ok, true );
	assert.strictEqual( p.contagem, 2 );
	assert.strictEqual( p.boa.revid, 1 );
	// $& e $1 no motivo ficam como estão
	assert.strictEqual( amb.A.reversao.resumo( 'Rev $2: $4', 'Bom', 'X', 1, 'custa $& e $1' ), 'Rev X: custa $& e $1' );
	assert.strictEqual( amb.A.reversao.resumo( 'Rev $2: $4', 'Bom', 'X', 1, '' ), 'Rev X' );
	amb.fechar();
} );

test( 'nível de aviso: marcas do Ronda e resumos do DiffTools', () => {
	const amb = criar();
	const AV = amb.A.avisos;
	const vand = AV.item( 'vandalismo' );
	const texto = 'blá <!-- ronda-aviso:vandalismo:1:2026-11-28 --> mais <!-- ronda-aviso:teste:2:2026-11-29 -->';

	assert.deepStrictEqual( { nivel: AV.anterior( vand, [], texto, AGORA, 30 ).nivel }, { nivel: 1 } );
	// Resumo "Segundo aviso sobre vandalismo" (padrão do Ronda e do DiffTools)
	const revs = [ { timestamp: '2026-11-30T10:00:00Z', comment: 'Segundo aviso sobre vandalismo' } ];

	assert.strictEqual( AV.anterior( vand, revs, texto, AGORA, 30 ).nivel, 2 );
	// Fora da janela
	assert.strictEqual( AV.anterior( vand, revs, '', AGORA + 40 * DIA, 30 ), null );
	assert.deepStrictEqual( JSON.parse( JSON.stringify( AV.sugerir( { nivel: 2 } ) ) ), { nivel: 3, notificar: false } );
	assert.strictEqual( AV.sugerir( { nivel: 3 } ).notificar, true );
	assert.strictEqual( AV.sugerir( null ).nivel, 1 );

	const m = AV.maior( revs, texto, AGORA, 30 );
	assert.strictEqual( m.nivel, 2 );
	amb.fechar();
} );

test( 'texto do aviso igual ao do Ronda (predefinição, assinatura e marca)', () => {
	const amb = criar();
	const AV = amb.A.avisos;

	assert.strictEqual( AV.montar( AV.item( 'vandalismo' ), 2, { pagina: 'Brasil' }, { marca: true, data: '2026-12-01' } ),
		'{{subst:Aviso-vandalismo|2|Brasil}} ~~' + '~~ <!-- ronda-aviso:vandalismo:2:2026-12-01 -->' );
	assert.strictEqual( AV.montar( AV.item( 'ameaca' ), null, { pagina: 'X' } ), '{{subst:Av-ameaça}} ~~' + '~~' );
	// Aviso-cite fonte tem a página antes do nível (WP:AU)
	assert.strictEqual( AV.montar( AV.item( 'fontes' ), 2, { pagina: 'Brasil' } ), '{{subst:Aviso-cite fonte|Brasil|2}} ~~' + '~~' );
	assert.strictEqual( AV.resumo( AV.item( 'vandalismo' ), 3 ), 'Terceiro aviso sobre vandalismo' );
	assert.strictEqual( AV.resumo( AV.item( 'vandalismo' ), 1 ), 'Aviso sobre vandalismo' );
	amb.fechar();
} );

test( 'pedido de notificação de vandalismo pelo modelo /Padrão', () => {
	const amb = criar();
	const P = amb.A.pedido.montar;

	assert.strictEqual( P( '<includeonly>{{subst:Vandalismo2|Nome ou IP|Razão}}</includeonly>', '1.2.3.4', 'Vandalizou $1 vez' ),
		'{{subst:Vandalismo2|1.2.3.4|Vandalizou $1 vez}}' );
	assert.match( P( '', '1.2.3.4', 'x' ), /^== \[\[Special:Contributions\/1\.2\.3\.4\|1\.2\.3\.4\]\] ==\nx ~~~~$/ );
	amb.fechar();
} );

test( 'reverter: rollback no vandalismo (com o direito) e desfazer nos demais', async () => {
	const amb = criar( { rights: [ 'edit', 'rollback', 'patrol' ] } );
	const A = amb.A;
	const it = A.fila.normalizar( rc() );

	await A.iniciar();
	await A.operacoes.reverter( it, 'vandalismo' );
	let c = amb.calls.pop();

	assert.strictEqual( c.action, 'rollback' );
	assert.strictEqual( c._token, 'rollback' );
	assert.strictEqual( c.user, '200.1.2.3' );
	assert.match( c.summary, /identificadas como vandalismo \(via \[\[Usuário:Hyperxzy\/Atalaia\|Atalaia\]\] #Atalaia\)$/ );

	await A.operacoes.reverter( it, 'bf', 'fonte ruim' );
	c = amb.calls.pop();
	assert.strictEqual( c.action, 'edit' );
	assert.strictEqual( c.undo, 101 );
	assert.strictEqual( c.undoafter, 100 );
	assert.match( c.summary, /^Revertidas edições de boa-fé de \[\[Special:Contribs\/200\.1\.2\.3\|200\.1\.2\.3\]\]: fonte ruim/ );

	// Outra pessoa editou depois: nada é gravado
	const outro = A.fila.normalizar( rc( { user: 'Outro', anon: false } ) );
	await assert.rejects( Promise.resolve( A.operacoes.reverter( outro, 'normal' ) ) );
	assert.strictEqual( amb.calls.length, 0 );
	amb.fechar();
} );

test( 'reverter vandalismo e avisar: nível seguinte, ou notificar depois do terceiro', async () => {
	const amb = criar( {
		pagina: 'Especial:Página_em_branco/Atalaia',
		discussoes: {
			'Usuário(a) Discussão:200.1.2.3': {
				texto: '<!-- ronda-aviso:vandalismo:1:2026-11-30 -->',
				revisoes: [ { timestamp: '2026-11-30T10:00:00Z', comment: 'Aviso sobre vandalismo', user: 'Patrulheiro' } ]
			}
		},
		rc: [ rc() ]
	} );

	await amb.iniciar();
	assert.strictEqual( amb.A.app.atual.pagina, 'Brasil' );
	amb.A.app.executar( amb.A.acao( 'reverter-vandalismo' ) );
	await amb.ate( () => amb.calls.length >= 2 );
	const [ rev, aviso ] = amb.calls;

	assert.strictEqual( rev.action, 'rollback' );
	assert.strictEqual( aviso.title, 'Usuário(a) Discussão:200.1.2.3' );
	assert.match( aviso.appendtext, /^\n\n\{\{subst:Aviso-vandalismo\|2\|Brasil\}\} ~~~~ <!-- ronda-aviso:vandalismo:2:\d{4}-\d\d-\d\d -->$/ );
	assert.match( aviso.summary, /^Segundo aviso sobre vandalismo/ );
	amb.fechar();

	// Já no nível 3: não avisa de novo; abre a notificação de vandalismo
	const amb3 = criar( {
		pagina: 'Especial:Página_em_branco/Atalaia',
		discussoes: { 'Usuário(a) Discussão:200.1.2.3': { texto: '<!-- ronda-aviso:vandalismo:3:2026-11-30 -->', revisoes: [] } },
		rc: [ rc() ]
	} );

	await amb3.iniciar();
	amb3.A.app.executar( amb3.A.acao( 'reverter-vandalismo' ) );
	await amb3.ate( () => amb3.dialogo().length > 0 );
	assert.strictEqual( amb3.calls.length, 1 );
	// Já tem o último aviso: sugere o bloqueio (sem o direito, só a notificação)
	assert.strictEqual( amb3.dialogo().find( '.ui-dialog-title' ).text(), '200.1.2.3 já recebeu o último aviso' );
	assert.strictEqual( amb3.botao( 'Bloquear' ).length, 0 );
	amb3.botao( 'Notificar vandalismo' ).trigger( 'click' );
	assert.strictEqual( amb3.dialogo().find( '.ui-dialog-title' ).text(), 'Notificar vandalismo de 200.1.2.3' );
	amb3.botao( 'OK' ).trigger( 'click' );
	await amb3.ate( () => amb3.calls.length >= 2 );
	const pedido = amb3.calls[ 1 ];

	assert.strictEqual( pedido.title, 'Wikipédia:Pedidos/Notificações de vandalismo' );
	assert.match( pedido.appendtext, /Continua vandalizando depois do último aviso \(em \[\[Brasil\]\]\)/ );
	amb3.fechar();
} );

test( 'simulação: nada é enviado', async () => {
	const amb = criar( { atalaiaConfig: { dryRun: true } } );
	const it = amb.A.fila.normalizar( rc() );

	await amb.A.iniciar();
	await amb.A.operacoes.reverter( it, 'normal' );
	assert.strictEqual( amb.calls.length, 0 );
	assert.ok( amb.notificacoes.some( ( n ) => /Simulação: nada foi salvo/.test( n ) ) );
	amb.fechar();
} );

test( 'preferências: o sufixo do resumo não vem das salvas; listas substituem o padrão', () => {
	const amb = criar( { options: { 'userjs-atalaia': JSON.stringify( { summarySuffix: ' (hack)', fila: { dominios: [], intervalo: 20 } } ) } } );

	assert.match( amb.A.config.summarySuffix, /Atalaia/ );
	assert.deepStrictEqual( JSON.parse( JSON.stringify( amb.A.config.fila.dominios ) ), [] );
	assert.strictEqual( amb.A.config.fila.limite, 100 );
	amb.fechar();
} );
