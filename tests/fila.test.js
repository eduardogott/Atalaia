'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar, rc } = require( './ambiente.js' );

const amb = criar();
const A = amb.A;
const F = A.fila;
const json = ( v ) => JSON.parse( JSON.stringify( v ) );

test.after( () => amb.fechar() );

test( 'parâmetros da consulta seguem os filtros', () => {
	const base = { limite: 100, dominios: [ 0 ], usuarios: 'todos', naoPatrulhadas: true, robos: false, proprias: false, novas: true };
	let p = F.parametros( base, { patrol: true, eu: 'Eu', desde: null } );

	assert.strictEqual( p.list, 'recentchanges' );
	assert.strictEqual( p.rcnamespace, '0' );
	assert.strictEqual( p.rcshow, '!bot|!patrolled' );
	assert.strictEqual( p.rctype, 'edit|new' );
	assert.strictEqual( p.rcexcludeuser, 'Eu' );
	assert.match( p.rcprop, /oresscores/ );
	assert.match( p.rcprop, /patrolled/ );
	assert.strictEqual( p.rcend, undefined );

	// Sem o direito patrol: nem o filtro nem a propriedade (a API recusaria)
	p = F.parametros( Object.assign( {}, base, { usuarios: 'anonimos', novas: false, dominios: [] } ), { patrol: false, eu: 'Eu', desde: '2026-12-01T12:00:00Z', ores: false } );
	assert.strictEqual( p.rcshow, '!bot|anon' );
	assert.strictEqual( p.rctype, 'edit' );
	assert.strictEqual( p.rcnamespace, undefined );
	assert.doesNotMatch( p.rcprop, /oresscores|patrolled/ );
	assert.strictEqual( p.rcend, '2026-12-01T12:00:00Z' );

	p = F.parametros( Object.assign( {}, base, { dominios: [ '0|2', 4 ], proprias: true, robos: true, usuarios: 'registrados' } ), { patrol: true, eu: 'Eu' } );
	assert.strictEqual( p.rcnamespace, '0|2|4' );
	assert.strictEqual( p.rcshow, '!patrolled|!anon' );
	assert.strictEqual( p.rcexcludeuser, undefined );
} );

test( 'normalizar lê ORES, patrulha, contas temporárias e páginas novas', () => {
	let it = F.normalizar( rc() );

	assert.strictEqual( it.pagina, 'Brasil' );
	assert.strictEqual( it.anonimo, true );
	assert.strictEqual( it.delta, -100 );
	assert.strictEqual( it.patrulhada, false );
	assert.strictEqual( it.ores.dano, 0.9 );
	assert.strictEqual( it.ores.boaFe, 0.2 );

	it = F.normalizar( rc( { user: '~2026-12345-6', anon: true, type: 'new', old_revid: 0, oresscores: undefined, unpatrolled: false, patrolled: true } ) );
	assert.strictEqual( it.temporario, true );
	assert.strictEqual( it.anonimo, false );
	assert.strictEqual( it.novo, true );
	assert.strictEqual( it.oldRevid, 0 );
	assert.strictEqual( it.ores.dano, null );
	assert.strictEqual( it.patrulhada, true );
} );

test( 'pontuação: ORES, IP, novato, avisos, remoção e etiquetas', () => {
	const pesos = A.config.pontuacao;
	const ip = F.pontuar( F.normalizar( rc() ), null, pesos, 0 );

	// 0,9 × 60 + 0,8 × 30 + 15 (IP) = 93
	assert.strictEqual( ip.pontos, 93 );
	assert.ok( ip.motivos.some( ( m ) => /dano provável \(90%\)/.test( m ) ) );

	const limpo = F.normalizar( rc( { user: 'Veterano', anon: false, oresscores: { damaging: { true: 0.02 }, goodfaith: { true: 0.99 } }, newlen: 1010 } ) );
	assert.ok( F.pontuar( limpo, { editcount: 9000 }, pesos, 0 ).pontos < 5 );
	assert.strictEqual( F.pontuar( limpo, { editcount: 3 }, pesos, 0 ).pontos, F.pontuar( limpo, { editcount: 9000 }, pesos, 0 ).pontos + pesos.novato );

	const branqueio = F.normalizar( rc( { oresscores: undefined, tags: [ 'mw-blank' ], oldlen: 5000, newlen: 0 } ) );
	const p = F.pontuar( branqueio, null, pesos, 2 );
	assert.strictEqual( p.pontos, 15 + 2 * 15 + 15 + 40 );
	assert.ok( p.motivos.some( ( m ) => /já avisado \(nível 2\)/.test( m ) ) );
	assert.ok( p.motivos.some( ( m ) => /removeu 5000 bytes/.test( m ) ) );

	// Reversões quase não pontuam
	const reversao = F.normalizar( rc( { oresscores: undefined, tags: [ 'mw-rollback' ], anon: false, user: 'Reversor', newlen: 1000 } ) );
	assert.strictEqual( F.pontuar( reversao, { editcount: 5000 }, pesos, 0 ).pontos, 0 );
} );

test( 'filtros que a API não faz: lista branca, robôs, novatos', () => {
	const cfg = Object.assign( {}, A.config.fila );
	const ip = F.normalizar( rc() );
	const conta = F.normalizar( rc( { user: 'Fulano', anon: false } ) );

	assert.ok( F.passa( ip, null, cfg, { eu: 'Eu', listaBranca: [] } ) );
	assert.ok( !F.passa( ip, null, cfg, { eu: 'Eu', listaBranca: [ '200.1.2.3' ] } ) );
	assert.ok( !F.passa( F.normalizar( rc( { user: 'Eu', anon: false } ) ), null, cfg, { eu: 'Eu' } ) );
	assert.ok( !F.passa( F.normalizar( rc( { bot: true } ) ), null, cfg, { eu: 'Eu' } ) );

	cfg.usuarios = 'novatos';
	assert.ok( F.passa( ip, null, cfg, { eu: 'Eu' } ) );
	assert.ok( F.passa( conta, { editcount: 10 }, cfg, { eu: 'Eu' } ) );
	assert.ok( !F.passa( conta, { editcount: 500 }, cfg, { eu: 'Eu' } ) );
	assert.ok( !F.passa( conta, null, cfg, { eu: 'Eu' } ) );
} );

function item( o ) {
	const it = F.normalizar( rc( o ) );

	it.pontos = o.pontos === undefined ? 50 : o.pontos;
	it.motivos = [];
	return it;
}

test( 'fila: edições seguidas do mesmo usuário viram uma entrada com o diff acumulado', () => {
	const fila = new F.Fila( {} );

	fila.adicionar( [ item( { revid: 102, old_revid: 101, rcid: 2, oldlen: 900, newlen: 850, pontos: 10, timestamp: '2026-12-01T12:01:00Z' } ),
		item( { revid: 101, old_revid: 100, rcid: 1, pontos: 70 } ) ] );
	assert.strictEqual( fila.tamanho(), 1 );
	const e = fila.primeiro();

	assert.strictEqual( e.oldRevid, 100 );
	assert.strictEqual( e.revid, 102 );
	assert.strictEqual( e.contagem, 2 );
	assert.strictEqual( e.delta, -150 );
	assert.deepStrictEqual( json( e.rcids ), [ 1, 2 ] );
	assert.strictEqual( e.pontos, 70 );
} );

test( 'fila: edição de outra pessoa substitui a anterior; versões vistas não voltam', () => {
	const fila = new F.Fila( { minimo: 20 } );

	fila.adicionar( [ item( { revid: 101 } ) ] );
	const r = fila.adicionar( [ item( { revid: 102, old_revid: 101, user: 'Reversor', anon: false, pontos: 0 } ) ] );

	// A reversão (pontuação 0) não entra, e a edição revertida sai
	assert.strictEqual( fila.tamanho(), 0 );
	assert.deepStrictEqual( json( r.removidos ), [ 'Brasil' ] );

	fila.adicionar( [ item( { revid: 201, title: 'Portugal' } ) ] );
	fila.tirar( fila.primeiro() );
	fila.adicionar( [ item( { revid: 201, title: 'Portugal' } ) ] );
	assert.strictEqual( fila.tamanho(), 0 );
} );

test( 'fila: ordem por pontuação ou por horário, com limite', () => {
	const fila = new F.Fila( { maximo: 2 } );

	fila.adicionar( [
		item( { revid: 1, title: 'A', pontos: 10, timestamp: '2026-12-01T12:03:00Z' } ),
		item( { revid: 2, title: 'B', pontos: 90, timestamp: '2026-12-01T12:01:00Z' } ),
		item( { revid: 3, title: 'C', pontos: 50, timestamp: '2026-12-01T12:02:00Z' } )
	] );
	assert.deepStrictEqual( json( fila.itens.map( ( i ) => i.pagina ) ), [ 'B', 'C' ] );

	fila.opts.ordem = 'tempo';
	fila.opts.maximo = 10;
	fila.adicionar( [ item( { revid: 4, title: 'D', pontos: 0, timestamp: '2026-12-01T12:05:00Z' } ) ] );
	assert.deepStrictEqual( json( fila.itens.map( ( i ) => i.pagina ) ), [ 'D', 'C', 'B' ] );
	assert.strictEqual( fila.removerUsuario( '200.1.2.3' ), 3 );
} );

test( 'bloqueios anteriores pesam mais quanto mais recentes (até 3; mais de 1 ano não soma)', () => {
	const amb = criar();
	const F = amb.A.fila;
	const faixas = amb.A.config.pontuacao.bloqueiosAnteriores;
	const agora = Date.parse( '2026-12-02T12:00:00Z' );
	const dia = 864e5;
	const pts = ( dias ) => JSON.parse( JSON.stringify( F.pontosBloqueios( dias.map( ( d ) => agora - d * dia ), faixas, agora ) ) );

	assert.deepStrictEqual( pts( [ 2 ] ), [ { dias: 2, pontos: 40 } ] );
	assert.deepStrictEqual( pts( [ 7 ] ), [ { dias: 7, pontos: 25 } ] );
	assert.deepStrictEqual( pts( [ 29 ] ), [ { dias: 29, pontos: 25 } ] );
	assert.deepStrictEqual( pts( [ 31 ] ), [ { dias: 31, pontos: 15 } ] );
	assert.deepStrictEqual( pts( [ 200 ] ), [ { dias: 200, pontos: 10 } ] );
	assert.deepStrictEqual( pts( [ 400 ] ), [] );
	// Só os 3 que valem mais
	assert.deepStrictEqual( pts( [ 400, 200, 60, 10, 1 ] ).map( ( b ) => b.pontos ), [ 40, 25, 15 ] );

	// Na pontuação: uma linha por bloqueio
	const it = F.normalizar( rc( { user: 'Fulano', anon: false } ) );
	const r = F.pontuar( it, { editcount: 500 }, amb.A.config.pontuacao, 0, 50, { datasBloqueios: [ agora - 3 * dia, agora - 100 * dia ] }, agora );
	const det = r.detalhes.map( ( d ) => d.texto + '=' + d.pontos ).join( ' | ' );

	assert.match( det, /bloqueado há 3 dias=40/ );
	assert.match( det, /bloqueado há 100 dias=10/ );
} );

test( 'bloqueios de menos de 1 hora (pela duração ou desfeitos logo) não contam', () => {
	const amb = criar();
	const P = amb.A.perfil;
	const agora = Date.parse( '2026-12-02T12:00:00Z' );
	const iso = ( h ) => new Date( agora - h * 36e5 ).toISOString();
	const log = [
		// Bloqueado por engano e desbloqueado 10 minutos depois
		{ type: 'block', action: 'unblock', timestamp: iso( 47.8 ) },
		{ type: 'block', action: 'block', timestamp: iso( 48 ), params: { duration: '1 week' } },
		// Bloqueio de 30 minutos
		{ type: 'block', action: 'block', timestamp: iso( 100 ), params: { duration: '30 minutes' } },
		// Bloqueio de 31 horas, cumprido
		{ type: 'block', action: 'block', timestamp: iso( 200 ), params: { duration: '31 hours' } },
		// Expiração gravada nos detalhes: 2 horas
		{ type: 'block', action: 'block', timestamp: iso( 300 ), params: { duration: '2 hours', expiry: iso( 298 ) } },
		// Desbloqueado depois de 3 horas: conta
		{ type: 'block', action: 'unblock', timestamp: iso( 397 ) },
		{ type: 'block', action: 'block', timestamp: iso( 400 ), params: { duration: 'infinite' } }
	];

	assert.strictEqual( P.duracaoEfetiva( log[ 1 ], log ), 12 * 6e4 );
	assert.strictEqual( P.duracaoEfetiva( log[ 2 ], log ), 30 * 6e4 );
	assert.strictEqual( P.duracaoEfetiva( log[ 4 ], log ), 2 * 36e5 );
	assert.strictEqual( P.duracaoEfetiva( log[ 6 ], log ), 3 * 36e5 );
	const p = P.calcular( { logevents: log }, agora );

	assert.strictEqual( p.bloqueios, 3 );
	assert.deepStrictEqual( JSON.parse( JSON.stringify( p.datasBloqueios ) ), [ iso( 200 ), iso( 300 ), iso( 400 ) ].map( ( t ) => Date.parse( t ) ) );
} );

test( 'contas de confiança descontam pontos (só o grupo que desconta mais)', () => {
	const amb = criar();
	const F = amb.A.fila;
	const pesos = amb.A.config.pontuacao;
	const it = F.normalizar( rc( { user: 'Fulana', anon: false } ) );
	const det = ( groups ) => F.pontuar( it, { editcount: 9000, groups }, pesos, 0, 50, null ).detalhes
		.filter( ( d ) => /confiança/.test( d.texto ) ).map( ( d ) => d.texto + '=' + d.pontos ).join( ' | ' );

	assert.strictEqual( det( [ '*', 'user' ] ), '' );
	assert.strictEqual( det( [ 'extendedconfirmed' ] ), 'conta de confiança (autoconfirmado(a) estendido(a))=-10' );
	assert.strictEqual( det( [ 'extendedconfirmed', 'autoreviewer', 'rollbacker' ] ), 'conta de confiança (reversor(a))=-30' );
	assert.strictEqual( det( [ 'autoreviewer', 'sysop' ] ), 'conta de confiança (administrador(a))=-40' );
} );
