'use strict';

/*
 * Propor eliminação rápida (regras por domínio, marca, aviso ao criador), bloqueios
 * em outras wikis no bloco Usuário e o modo de demonstração.
 */
const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar, rc } = require( './ambiente.js' );

const APP = 'Especial:Página_em_branco/Atalaia';
const json = ( v ) => JSON.parse( JSON.stringify( v ) );
const regras = ( lista ) => json( lista.map( ( r ) => r.rule ) );

test( 'ER: só as regras que valem para o domínio da página', () => {
	const amb = criar();
	const ER = amb.A.er;

	assert.deepStrictEqual( regras( ER.regras( { ns: 0 } ) ), [ 'A2', 'A3', 'A4', 'A5', 'A6', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7' ] );
	assert.deepStrictEqual( regras( ER.regras( { ns: 0, redirecionamento: true } ) ), [ 'R1', 'R2' ] );
	assert.deepStrictEqual( regras( ER.regras( { ns: 1 } ) ), [ 'D1', 'D2', 'G1', 'G2', 'G5', 'G7' ] );
	assert.deepStrictEqual( regras( ER.regras( { ns: 2 } ) ), [ 'U1', 'U2', 'G1', 'G2', 'G5', 'G7' ] );
	assert.deepStrictEqual( regras( ER.regras( { ns: 10 } ) ), [ 'P1', 'P2', 'G1', 'G2', 'G5', 'G7' ] );
	assert.deepStrictEqual( regras( ER.regras( { ns: 14 } ) ), [ 'C1', 'G1', 'G2', 'G5', 'G7' ] );
	assert.deepStrictEqual( regras( ER.regras( { ns: 828 } ) ), [] );

	assert.strictEqual( ER.marca( 'A4', 'sem fontes | nada', 0 ), '{{ER|A4|3=sem fontes {{!}} nada|2=~~' + '~~}}\n' );
	assert.strictEqual( ER.marca( 'P1', '', 10 ), '<noinclude>{{ER|P1|2=~~' + '~~}}</noinclude>' );
	assert.ok( ER.temEliminacao( 'texto\n{{ESR-bio|1=x}}' ) );
	assert.ok( ER.temEliminacao( '{{ER|G3}}' ) );
	assert.ok( !ER.temEliminacao( '{{Esboço}}' ) );

	const agora = Date.parse( '2026-12-01T12:00:00Z' );

	assert.strictEqual( ER.criador( [ { user: 'Fulano', timestamp: '2026-12-01T11:00:00Z' } ], 'Eu', agora ), 'Fulano' );
	assert.strictEqual( ER.criador( [ { user: 'Eu', timestamp: '2026-12-01T11:00:00Z' } ], 'Eu', agora ), null );
	assert.strictEqual( ER.criador( [ { user: '1.2.3.4', timestamp: '2026-11-29T11:00:00Z' } ], 'Eu', agora ), null );
	assert.strictEqual( ER.criador( [ { user: 'X', timestamp: '2026-12-01T11:00:00Z', comment: 'moveu [[A]] para [[B]]' } ], 'Eu', agora ), null );
} );

test( 'ER: diálogo com as regras do artigo; marca no topo e avisa o criador (novato)', async () => {
	const nova = rc( { type: 'new', old_revid: 0, revid: 301, title: 'Banda X', user: 'Banda.oficial', anon: false, oldlen: 0, newlen: 80 } );
	const amb = criar( {
		pagina: APP, rc: [ nova ], rights: [ 'edit', 'patrol' ],
		usuarios: { 'Banda.oficial': { editcount: 1 } },
		responder: ( p ) => {
			if ( p.titles === 'Banda X' && p.rvprop === 'content' ) {
				return { query: { pages: [ { title: 'Banda X', revisions: [ { slots: { main: { content: 'A melhor banda!!!' } } } ] } ] } };
			}
			if ( p.titles === 'Banda X' && p.rvdir === 'newer' ) {
				return { query: { pages: [ { title: 'Banda X', revisions: [ { user: 'Banda.oficial', timestamp: new Date().toISOString(), comment: '' } ] } ] } };
			}
			return undefined;
		}
	} );
	const { $ } = amb;

	await amb.iniciar();
	assert.strictEqual( amb.A.app.atual.pagina, 'Banda X' );
	assert.ok( !$( '.atalaia-botao-eliminar-rapida' ).prop( 'disabled' ) );
	amb.tecla( 'd' );
	const $d = amb.dialogo();

	assert.strictEqual( $d.find( '.ui-dialog-title' ).text(), 'Propor a eliminação rápida de "Banda X"' );
	assert.strictEqual( $d.find( 'select' ).first().find( 'option' ).length, 12 );
	// Conta nova: o aviso para novatos vem marcado
	assert.strictEqual( $d.find( 'select' ).eq( 1 ).val(), 'Aviso-ER-novato' );
	assert.match( $d.find( 'a[href*=copyvios]' ).attr( 'href' ), /title=Banda%20X/ );
	$d.find( 'select' ).first().val( 'A4' ).trigger( 'change' );
	$d.find( 'input[type=text]' ).val( 'banda sem importância' );
	amb.botao( 'Propor' ).trigger( 'click' );
	await amb.ate( () => amb.calls.length >= 2 );
	const [ marca, aviso ] = amb.calls;

	assert.strictEqual( marca.title, 'Banda X' );
	assert.strictEqual( marca.prependtext, '{{ER|A4|3=banda sem importância|2=~~' + '~~}}\n' );
	assert.strictEqual( marca.summary.split( ' (via' )[ 0 ], 'Eliminação rápida: proposta pela regra [[WP:A4|A4]]' );
	assert.strictEqual( aviso.title, 'Usuário(a) Discussão:Banda.oficial' );
	assert.match( aviso.appendtext, /\{\{subst:Aviso-ER-novato\|Banda X\|A4\|3=banda sem importância\}\} ~~~~/ );
	await amb.ate( () => amb.calls.some( ( c ) => c.action === 'patrol' ) );
} );

test( 'ER: página já marcada não recebe outra marca', async () => {
	const amb = criar( {
		pagina: APP, rc: [ rc() ],
		responder: ( p ) => ( p.titles === 'Brasil' && p.rvprop === 'content' ?
			{ query: { pages: [ { title: 'Brasil', revisions: [ { slots: { main: { content: '{{ESR|1=x}}\nTexto' } } } ] } ] } } : undefined )
	} );

	await amb.iniciar();
	await assert.rejects( Promise.resolve( amb.A.operacoes.proporER( amb.A.app.atual, { regra: amb.A.catalogo.er[ 0 ], obs: '', aviso: '' } ) ) );
	assert.strictEqual( amb.calls.length, 0 );
} );

test( 'Usuário: trava e bloqueios em outras wikis aparecem no bloco e somam à pontuação', async () => {
	const amb = criar( {
		pagina: APP, rc: [ rc( { user: 'Spammer', anon: false } ) ],
		perfis: { Spammer: { global: { name: 'Spammer', merged: [
			{ wiki: 'enwiki', url: 'https://en.wikipedia.org', blocked: { expiry: 'infinity', reason: 'Spam-only account' } },
			{ wiki: 'eswiki', url: 'https://es.wikipedia.org', blocked: { expiry: '2027-01-01T00:00:00Z', reason: 'Spam' } },
			{ wiki: 'ptwiki', url: 'https://pt.wikipedia.org' }
		] } } },
		config: { wgDBname: 'ptwiki' }
	} );
	const { $ } = amb;

	await amb.iniciar();
	await amb.ate( () => /bloqueado em 2 wikis/.test( $( '.atalaia-bloco[data-id=usuario]' ).text() ) );
	const t = $( '.atalaia-bloco[data-id=usuario]' ).text();

	assert.match( t, /enwiki/ );
	assert.match( t, /Spam-only account/ );
	assert.strictEqual( $( '.atalaia-bloco[data-id=usuario] a[href^="https://en.wikipedia.org/wiki/Special:Contributions/Spammer"]' ).length, 1 );
	assert.ok( amb.A.app.atual.detalhes.some( ( d ) => d.texto === 'bloqueado em 2 outras wikis' && d.pontos === 20 ) );
} );

test( 'demonstração: wiki de mentira, edições chegando e ações gravando nela (sem rede)', async () => {
	const amb = criar( { pagina: APP, atalaiaConfig: { demo: true }, rights: [] } );
	const { $ } = amb;
	const A = amb.A;

	await amb.iniciar();
	await amb.ate( () => A.app.atual && $( '.atalaia-diff table' ).length );
	assert.ok( A.demo.ativo );
	assert.ok( A.can( 'rollback' ) && A.can( 'block' ) );
	assert.match( $( '.atalaia-pilula-demo' ).text(), /Demonstração/ );
	assert.strictEqual( amb.consultas.length, 0 ); // nada foi para a API simulada do teste (nem para a rede)
	assert.ok( A.app.fila.tamanho() >= 3 );

	// A mais suspeita é o branqueamento de Fotossíntese ou o vandalismo no Brasil
	const it = A.app.atual;

	assert.ok( [ 'Fotossíntese', 'Brasil' ].indexOf( it.pagina ) !== -1, it.pagina );
	A.app.executar( A.acao( 'reverter' ) );
	await amb.ate( () => A.demo._paginas[ it.pagina ].revs[ 0 ].user === A.demo.EU, 10000 );
	assert.strictEqual( amb.calls.length, 0 );
	assert.match( A.demo._paginas[ it.pagina ].revs[ 0 ].comment, /Desfeita\(s\)|Revertida/ );
	assert.match( $( '.atalaia-bloco[data-id=sessao]' ).text(), /Reverteu/ );

	// Diff simulado com realce do trecho
	const d = A.demo._diff( 'linha um\ntexto antigo aqui', 'linha um\ntexto novo aqui', false );

	assert.match( d, /<del class="diffchange diffchange-inline">antigo<\/del>/ );
	assert.match( d, /<ins class="diffchange diffchange-inline">novo<\/ins>/ );
} );

test( 'demonstração: avisos sobem de nível e o último aviso leva à sugestão de bloqueio', async () => {
	const amb = criar( { pagina: APP, atalaiaConfig: { demo: true } } );
	const A = amb.A;

	await amb.iniciar();
	// Zoeira123 já tem o nível 2 de vandalismo na demonstração: o próximo é o 3
	const brasil = A.demo._eventos.find( ( e ) => e.title === 'Brasil' );

	// Os filtros de edições de exemplo olham o texto: as edições entram assim que o diff
	// chega, e a mais suspeita abre quando o lote inteiro entrou
	await amb.ate( () => A.app.atual );
	const item = A.app.atual && A.app.atual.pagina === 'Brasil' ? A.app.atual : A.app.fila.itens.find( ( i ) => i.pagina === 'Brasil' );

	assert.ok( brasil && item );
	if ( A.app.atual !== item ) {
		A.app.abrir( item );
	}
	await amb.ate( () => A.app.atual === item && item.superada === false, 10000 );
	A.app.executar( A.acao( 'reverter-vandalismo' ) );
	const disc = 'Usuário(a) Discussão:Zoeira123';

	// Máquinas lentas (CI): a reversão e o aviso passam por várias etapas assíncronas
	await amb.ate( () => A.demo._paginas[ disc ].revs[ 0 ].user === A.demo.EU, 10000 );
	assert.match( A.demo._paginas[ disc ].revs[ 0 ].content, /\{\{subst:Aviso-vandalismo\|3\|Brasil\}\}/ );
	assert.match( A.demo._paginas[ disc ].revs[ 0 ].comment, /^Terceiro aviso sobre vandalismo/ );
} );
