'use strict';

/*
 * Filtros de edições (src/Atalaia-filtros.js): leitura da página JSON, avaliação
 * das condições, texto do diff, ações na fila (ocultar, destacar, fixar, som) e o
 * diálogo que grava a lista.
 */
const test = require( 'node:test' );
const assert = require( 'node:assert' );
const fs = require( 'fs' );
const path = require( 'path' );
const { criar, rc } = require( './ambiente.js' );

const APP = 'Especial:Página_em_branco/Atalaia';
const PAGINA = 'User:Eu/Atalaia-filtros.json';
const json = ( v ) => JSON.parse( JSON.stringify( v ) );

const amb = criar();
const A = amb.A;
const FL = A.filtros;

test.after( () => amb.fechar() );

/** Resposta da API para a página de filtros (prop=revisions com rvprop=ids|content) */
function paginaFiltros( filtros, titulo ) {
	return ( params ) => {
		if ( params.prop === 'revisions' && /content/.test( params.rvprop || '' ) && params.titles && /Atalaia-filtros/.test( params.titles ) ) {
			return { query: {
				normalized: [ { from: titulo || PAGINA, to: 'Usuário(a):Eu/Atalaia-filtros.json' } ],
				pages: [ { title: 'Usuário(a):Eu/Atalaia-filtros.json', revisions: filtros === null ? undefined :
					[ { revid: 7, slots: { main: { content: typeof filtros === 'string' ? filtros : JSON.stringify( { filtros: filtros } ) } } } ],
				missing: filtros === null ? true : undefined } ]
			} };
		}
		return undefined;
	};
}

function item( o ) {
	return Object.assign( { revid: 1, oldRevid: 0, pagina: 'Brasil', ns: 0, usuario: 'Fulano', resumo: '', etiquetas: [],
		info: { editcount: 10, groups: [ '*', 'user' ] } }, o );
}

test( 'normalizar: expressões compiladas, padrões, erros legíveis', () => {
	let f = FL.normalizar( { nome: 'Spotify', adicionado: 'open\\.spotify\\.com', acoes: { destacar: true, fixar: 1 } } );

	assert.strictEqual( f.id, 'spotify' );
	assert.deepStrictEqual( json( f.adicionado ), [ 'open\\.spotify\\.com' ] );
	assert.strictEqual( f.re.adicionado[ 0 ].flags, 'im' );
	assert.strictEqual( f.acoes.destacar, 'amarelo' );
	assert.strictEqual( f.acoes.fixar, true );
	assert.strictEqual( f.ativo, true );
	assert.deepStrictEqual( json( f.erros ), [] );

	f = FL.normalizar( { id: 'x', titulo: [ 'ok', '(' ], maiusculas: true, acoes: { destacar: 'rosa', som: 'buzina' } } );
	assert.strictEqual( f.re.titulo[ 0 ].flags, 'm' );
	assert.strictEqual( f.erros.length, 3 );
	assert.match( f.erros[ 0 ], /^Título: expressão inválida "\("/ );
	assert.match( f.erros[ 1 ], /Cor desconhecida: "rosa"/ );
	assert.match( f.erros[ 2 ], /Som desconhecido: "buzina"/ );

	// Sem nenhuma condição, casaria com tudo: é um erro
	f = FL.normalizar( { nome: 'Vazio', dominios: [ 0 ], acoes: { ocultar: true } } );
	assert.match( f.erros[ 0 ], /ao menos uma condição/ );
	assert.strictEqual( FL.avaliar( f, item() ), false );
	assert.strictEqual( FL.normalizar( { resumo: 'x', acoes: { som: 'https://upload.wikimedia.org/a.ogg' } } ).erros.length, 0 );
} );

test( 'ler e serializar: o formato da página, ida e volta', () => {
	const texto = JSON.stringify( { filtros: [
		{ id: 'a', nome: 'A', resumo: 'x', acoes: { ocultar: true } },
		{ id: 'a', nome: 'Repetido', titulo: [ 'y', 'z' ], todos: true, dominios: [ 0, 2 ], isentos: [ 'Sysop' ], edicoesMax: 50,
			ativo: false, acoes: { destacar: 'azul', som: 'duplo', notificar: true } }
	] } );
	const lista = FL.ler( texto, PAGINA );

	assert.strictEqual( lista.length, 2 );
	assert.strictEqual( lista[ 1 ].id, 'a-2' );
	assert.strictEqual( lista[ 1 ].chave, PAGINA + '#a-2' );
	assert.deepStrictEqual( json( lista[ 1 ].isentos ), [ 'sysop' ] );
	assert.deepStrictEqual( json( JSON.parse( FL.serializar( lista ) ) ), { filtros: [
		{ id: 'a', nome: 'A', resumo: 'x', acoes: { ocultar: true } },
		{ id: 'a-2', nome: 'Repetido', ativo: false, titulo: [ 'y', 'z' ], todos: true, dominios: [ 0, 2 ], isentos: [ 'sysop' ],
			edicoesMax: 50, acoes: { destacar: 'azul', som: 'duplo', notificar: true } }
	] } );
	// Também uma lista solta; página vazia = nenhum filtro
	assert.strictEqual( FL.ler( '[ { "resumo": "x" } ]' ).length, 1 );
	assert.deepStrictEqual( json( FL.ler( '  ' ) ), [] );
	assert.throws( () => FL.ler( '{ filtros: [] }' ), /JSON inválido/ );
	assert.throws( () => FL.ler( '{ "outra": 1 }' ), /precisa ser/ );
} );

test( 'textos do diff: só os trechos mudados nas linhas alteradas; linhas novas inteiras', () => {
	const corpo = '<tr><td class="diff-marker">−</td><td class="diff-deletedline"><div>Texto <del class="diffchange">antigo</del> aqui</div></td>' +
		'<td class="diff-marker">+</td><td class="diff-addedline"><div>Texto <ins class="diffchange">novo</ins> aqui</div></td></tr>' +
		'<tr><td colspan="2" class="diff-empty"></td><td class="diff-marker">+</td><td class="diff-addedline"><div>* [https://open.spotify.com/track/1 ouça]</div></td></tr>' +
		'<tr><td class="diff-marker">−</td><td class="diff-deletedline"><div>{{Info/Futebolista}}</div></td><td colspan="2" class="diff-empty"></td></tr>' +
		'<tr><td class="diff-context"><div>Texto que ficou</div></td></tr><img src="x" onerror="window.xss=1">';
	const t = FL.textos( { corpo: corpo } );

	assert.strictEqual( t.adicionado, 'novo\n* [https://open.spotify.com/track/1 ouça]' );
	assert.strictEqual( t.removido, 'antigo\n{{Info/Futebolista}}' );
	assert.strictEqual( amb.w.xss, undefined );
	assert.deepStrictEqual( json( FL.textos( { novo: 'Página nova' } ) ), { adicionado: 'Página nova', removido: '' } );
} );

test( 'avaliar: campos, todas as linhas, maiúsculas, domínios, isentos e edições', () => {
	const f = ( o ) => FL.normalizar( o );
	const it = item( { pagina: 'Pelé', resumo: 'Adicionando link', usuario: 'Novato99', etiquetas: [ 'mw-replace', 'visualeditor' ] } );

	assert.strictEqual( FL.avaliar( f( { titulo: '^pel' } ), it ), true );
	assert.strictEqual( FL.avaliar( f( { titulo: '^pel', maiusculas: true } ), it ), false );
	assert.strictEqual( FL.avaliar( f( { resumo: [ 'nada', 'link' ] } ), it ), true );
	assert.strictEqual( FL.avaliar( f( { resumo: [ 'nada', 'link' ], todos: true } ), it ), false );
	assert.strictEqual( FL.avaliar( f( { usuario: '\\d+$', resumo: 'link' } ), it ), true );
	assert.strictEqual( FL.avaliar( f( { usuario: '\\d+$', resumo: 'fonte' } ), it ), false );
	assert.strictEqual( FL.avaliar( f( { etiquetas: '^mw-replace$' } ), it ), true );
	assert.strictEqual( FL.avaliar( f( { etiquetas: '^mw-blank$' } ), it ), false );
	assert.strictEqual( FL.avaliar( f( { etiquetas: '.' } ), item() ), false );
	assert.strictEqual( FL.avaliar( f( { titulo: '.', dominios: [ 2 ] } ), it ), false );
	assert.strictEqual( FL.avaliar( f( { titulo: '.', dominios: [ 0, 2 ] } ), it ), true );
	assert.strictEqual( FL.avaliar( f( { titulo: '.', isentos: [ 'user' ] } ), it ), false );
	assert.strictEqual( FL.avaliar( f( { titulo: '.', isentos: [ 'sysop' ] } ), it ), true );
	// IPs (sem dados da conta) contam como "*"
	assert.strictEqual( FL.avaliar( f( { titulo: '.', isentos: [ '*' ] } ), item( { info: null } ) ), false );
	assert.strictEqual( FL.avaliar( f( { titulo: '.', edicoesMax: 5 } ), it ), false );
	assert.strictEqual( FL.avaliar( f( { titulo: '.', edicoesMax: 10 } ), it ), true );
	assert.strictEqual( FL.avaliar( f( { titulo: '.', ativo: false } ), it ), false );

	// Texto da edição: sem ele, null (pendente); só se as outras condições casam
	const sp = f( { titulo: '.', adicionado: 'spotify\\.com', removido: '\\{\\{Info/' } );

	assert.strictEqual( FL.avaliar( sp, it ), null );
	assert.strictEqual( FL.avaliar( f( { titulo: 'Brasil', adicionado: 'x' } ), it ), false );
	assert.strictEqual( FL.avaliar( sp, it, { adicionado: 'open.spotify.com/x', removido: '{{Info/Música}}' } ), true );
	assert.strictEqual( FL.avaliar( sp, it, { adicionado: 'open.spotify.com/x', removido: '' } ), false );
	// ^ e $ valem por linha
	assert.strictEqual( FL.avaliar( f( { adicionado: '^oi$' } ), it, { adicionado: 'linha\noi\nfim' } ), true );
} );

test( 'verificar: casados, pendentes e marcas do item; ocultar dispensa o diff', () => {
	const lista = [
		FL.normalizar( { id: 'cor', resumo: 'link', acoes: { destacar: 'verde' } }, 'P' ),
		FL.normalizar( { id: 'fixa', titulo: 'Pel', acoes: { fixar: true, destacar: 'roxo' } }, 'P' ),
		FL.normalizar( { id: 'texto', adicionado: 'x', acoes: { som: 'bipe' } }, 'P' )
	];
	const it = item( { pagina: 'Pelé', resumo: 'link' } );
	let r = FL.verificar( it, lista );

	assert.deepStrictEqual( json( r.casados.map( ( f ) => f.chave ) ), [ 'P#cor', 'P#fixa' ] );
	assert.deepStrictEqual( json( r.pendentes.map( ( f ) => f.id ) ), [ 'texto' ] );
	assert.strictEqual( it.cor, 'verde' );
	assert.strictEqual( it.fixado, true );
	assert.strictEqual( it.ocultado, false );

	r = FL.verificar( it, lista.concat( [ FL.normalizar( { id: 'some', usuario: 'Fulano', acoes: { ocultar: true } }, 'P' ) ] ) );
	assert.strictEqual( it.ocultado, true );
	assert.deepStrictEqual( json( r.pendentes ), [] );
} );

test( 'fila: as fixadas ficam no topo; edições juntadas somam os filtros', () => {
	const F = A.fila;
	const fila = new F.Fila( { ordem: 'pontuacao', minimo: 30 } );
	const n = ( o ) => Object.assign( F.normalizar( rc( o ) ), { pontos: o.pontos } );
	const fixa = Object.assign( n( { rcid: 3, revid: 3, title: 'C', user: 'Z', pontos: 5 } ),
		{ filtros: [ { chave: 'P#a', nome: 'A', fixar: true, cor: 'azul' } ], fixado: true, cor: 'azul' } );

	fila.adicionar( [ n( { rcid: 1, revid: 1, title: 'A', user: 'X', pontos: 80 } ), n( { rcid: 2, revid: 2, title: 'B', user: 'Y', pontos: 50 } ),
		n( { rcid: 9, revid: 9, title: 'D', user: 'W', pontos: 1 } ), fixa ] );
	// A de 5 pontos entra mesmo abaixo do mínimo (30), por causa do filtro; a de 1 ponto, não
	assert.deepStrictEqual( json( fila.itens.map( ( i ) => i.pagina ) ), [ 'C', 'A', 'B' ] );
	assert.strictEqual( fila.primeiro().pagina, 'C' );

	const junta = F.juntar( fixa, Object.assign( n( { rcid: 4, revid: 4, old_revid: 3, title: 'C', user: 'Z' } ),
		{ filtros: [ { chave: 'P#b', nome: 'B', cor: 'vermelho' }, { chave: 'P#a', nome: 'A', fixar: true, cor: 'azul' } ], cor: 'vermelho' } ) );

	assert.deepStrictEqual( json( junta.filtros.map( ( f ) => f.chave ) ), [ 'P#a', 'P#b' ] );
	assert.strictEqual( junta.fixado, true );
	assert.strictEqual( junta.cor, 'vermelho' );
} );

test( 'todas as mensagens montadas dos filtros existem', () => {
	const msgs = A.messages;

	FL.CAMPOS.forEach( ( c ) => {
		assert.ok( msgs[ 'filtros-campo-' + c ], 'filtros-campo-' + c );
		assert.ok( msgs[ 'filtros-dica-' + c ], 'filtros-dica-' + c );
	} );
	FL.CORES.forEach( ( c ) => assert.ok( msgs[ 'filtros-cor-' + c ], 'filtros-cor-' + c ) );
	Object.keys( FL.SONS ).forEach( ( s ) => assert.ok( msgs[ 'filtros-som-' + s ], 'filtros-som-' + s ) );
	// O CSS tem as cores de destaque
	const css = fs.readFileSync( path.join( __dirname, '..', 'src', 'Atalaia.css' ), 'utf8' );

	FL.CORES.forEach( ( c ) => {
		assert.match( css, new RegExp( '\\.atalaia-destaque-' + c + ' ' ) );
		assert.match( css, new RegExp( '\\.atalaia-pilula-filtro-' + c + ' ' ) );
	} );
} );

/* ---------------- Na tela ---------------- */

function edicoes() {
	return [
		rc( { rcid: 1, revid: 101, old_revid: 100, title: 'Brasil', user: 'Vandalo', anon: false } ),
		rc( { rcid: 2, revid: 201, old_revid: 200, title: 'Portugal', user: 'Novato', anon: false, comment: 'Correção ortográfica',
			oresscores: { damaging: { true: 0.1 }, goodfaith: { true: 0.9 } } } ),
		rc( { rcid: 3, revid: 301, old_revid: 300, title: 'Spotify', user: 'Fã', anon: false,
			oresscores: { damaging: { true: 0.05 }, goodfaith: { true: 0.95 } } } ),
		rc( { rcid: 4, revid: 401, old_revid: 400, title: 'Música', user: 'Outro', anon: false,
			oresscores: { damaging: { true: 0.05 }, goodfaith: { true: 0.95 } } } )
	];
}

const DIFF_SPOTIFY = '<tr><td colspan="2" class="diff-empty"></td><td class="diff-marker">+</td><td class="diff-addedline"><div>[https://open.spotify.com/track/1 ouça]</div></td></tr>';

function telaComFiltros( filtros, extra ) {
	const sons = [];
	const a = criar( Object.assign( {
		pagina: APP,
		rc: edicoes(),
		responder: ( params ) => {
			const p = paginaFiltros( filtros )( params );

			if ( p ) {
				return p;
			}
			if ( params.action === 'compare' && params.torev === 301 ) {
				return { compare: { body: DIFF_SPOTIFY } };
			}
			return undefined;
		}
	}, extra || {} ) );

	a.sons = sons;
	// Som falso: conta o que tocaria
	a.w.AudioContext = function () {
		this.currentTime = 0;
		this.state = 'running';
		this.destination = {};
		this.createOscillator = () => ( { frequency: {}, connect: () => {}, start: () => sons.push( 'osc' ), stop: () => {} } );
		this.createGain = () => ( { gain: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }, connect: () => {} } );
	};
	return a;
}

const FILTROS = [
	{ id: 'ortografia', nome: 'Ortografia', resumo: 'ortogr', acoes: { ocultar: true } },
	{ id: 'spotify', nome: 'Spotify', adicionado: 'open\\.spotify\\.com', acoes: { destacar: 'laranja', fixar: true, som: 'bipe' } },
	{ id: 'vandalo', nome: 'Conta suspeita', usuario: '^Vandalo$', acoes: { destacar: 'vermelho' } },
	{ id: 'quebrado', nome: 'Quebrado', titulo: '(' }
];

test( 'na fila: oculta, destaca, fixa no topo e toca o som (o diff só das que precisam)', async () => {
	const t = telaComFiltros( FILTROS );
	const { $ } = t;

	await t.iniciar();
	await t.ate( () => t.A.app.atual && t.A.app.fila.tamanho() === 2 );
	const app = t.A.app;

	// A da correção ortográfica não entrou. As outras esperaram o diff (o filtro do Spotify
	// olha o texto) e a fixada abriu primeiro, mesmo com pontuação baixa
	assert.strictEqual( app.atual.pagina, 'Spotify' );
	assert.deepStrictEqual( json( app.fila.itens.map( ( i ) => i.pagina ) ), [ 'Brasil', 'Música' ] );
	assert.strictEqual( $( '.atalaia-entrada-pagina' ).filter( function () {
		return $( this ).text() === 'Portugal';
	} ).length, 0 );
	// O som tocou uma vez
	assert.strictEqual( t.sons.length, 1 );
	// O diff para os filtros foi pedido só para as edições que passaram nas outras condições
	// (todas, aqui: o filtro do Spotify só tem a condição do texto) e é o mesmo que a tela usa
	const compares = t.consultas.filter( ( q ) => q.action === 'compare' );

	assert.ok( compares.every( ( q ) => q.difftype === 'table' ) );
	// Cada diff é baixado uma vez só (em cache), mesmo usado pelos filtros e pela tela
	assert.strictEqual( new Set( compares.map( ( q ) => q.torev ) ).size, compares.length );
	assert.ok( !compares.some( ( q ) => q.torev === 201 ), 'a ocultada pelo resumo não baixa o diff' );

	// Pílulas e cores
	const brasil = $( '.atalaia-entrada' ).filter( function () {
		return $( this ).find( '.atalaia-entrada-pagina' ).text() === 'Brasil';
	} );

	assert.ok( brasil.hasClass( 'atalaia-destaque-vermelho' ) );
	assert.strictEqual( brasil.find( '.atalaia-pilula-filtro-vermelho' ).text(), 'Conta suspeita' );
	assert.strictEqual( $( '.atalaia-cabecalho .atalaia-pilula-filtro-laranja' ).text(), 'Spotify' );
	const spotify = $( '.atalaia-entrada-atual' );

	assert.ok( spotify.hasClass( 'atalaia-entrada-fixada' ) && spotify.hasClass( 'atalaia-destaque-laranja' ) );
	assert.ok( spotify.find( '.atalaia-entrada-fixar' ).length );
	// Uma fixada que chega depois vai para o topo da fila, sem tirar a aberta
	app.proxima();
	assert.strictEqual( app.atual.pagina, 'Brasil' );
	assert.strictEqual( t.A.filtros.acertos( 'Usuário(a):Eu/Atalaia-filtros.json#ortografia' ), 1 );
} );

test( 'diálogo: lista, erros, novo filtro pelo editor e gravação da página JSON', async () => {
	const t = telaComFiltros( FILTROS );
	const { $ } = t;

	await t.iniciar();
	$( '.atalaia-botao-filtros' ).trigger( 'click' );
	let $d = t.dialogo();

	assert.match( $d.find( '.ui-dialog-title' ).text(), /Filtros de edições/ );
	assert.strictEqual( $d.find( '.atalaia-filtro' ).length, 4 );
	assert.match( $d.find( '.atalaia-filtro-com-erro' ).text(), /expressão inválida/ );
	assert.match( $d.find( '.atalaia-filtro' ).first().text(), /1 edição nesta sessão/ );

	// Novo filtro: sem condição, o editor não fecha
	$d.find( '.atalaia-filtros-novo' ).trigger( 'click' );
	let $e = t.dialogo();

	$e.find( 'input' ).first().val( 'Links do Facebook' );
	t.botao( 'OK' ).trigger( 'click' );
	assert.match( t.dialogo().find( '.atalaia-filtro-erros' ).text(), /ao menos uma condição/ );
	$e = t.dialogo();
	$e.find( 'textarea[data-campo=adicionado]' ).val( 'facebook\\.com\n' );
	$e.find( 'select[data-campo=destacar]' ).val( 'azul' );
	$e.find( 'select[data-campo=som]' ).val( 'alarme' );
	$e.find( 'input[data-campo=notificar]' ).prop( 'checked', true );
	t.botao( 'OK' ).trigger( 'click' );
	$d = t.dialogo();
	assert.strictEqual( $d.find( '.atalaia-filtro' ).length, 5 );
	assert.match( $d.find( '.atalaia-filtro' ).last().text(), /Links do Facebook.*Azul.*Alarme.*Notificar/ );

	// Excluir o quebrado e salvar: uma edição só, com o JSON da lista
	$d.find( '.atalaia-filtro' ).eq( 3 ).find( '.atalaia-filtro-excluir' ).trigger( 'click' );
	t.botao( 'Salvar' ).trigger( 'click' );
	await t.ate( () => t.calls.some( ( c ) => c.action === 'edit' ) );
	const edit = t.calls.find( ( c ) => c.action === 'edit' );

	assert.strictEqual( edit.title, 'Usuário(a):Eu/Atalaia-filtros.json' );
	assert.strictEqual( edit.contentmodel, 'json' );
	assert.match( edit.summary, /^Filtros do Atalaia \(4\)/ );
	assert.deepStrictEqual( json( JSON.parse( edit.text ).filtros.map( ( f ) => f.id ) ), [ 'ortografia', 'spotify', 'vandalo', 'links-do-facebook' ] );
	assert.deepStrictEqual( json( JSON.parse( edit.text ).filtros[ 3 ] ), { id: 'links-do-facebook', nome: 'Links do Facebook',
		adicionado: 'facebook\\.com', acoes: { destacar: 'azul', som: 'alarme', notificar: true } } );
	// Já vale, sem recarregar
	assert.ok( t.A.filtros.ativos().some( ( f ) => f.id === 'links-do-facebook' ) );
} );

test( 'diálogo: JSON à mão, listas seguidas (desligar um filtro só para você) e desligar tudo', async () => {
	const SEGUIDA = 'Usuário(a):Outra/Atalaia-filtros.json';
	const t = telaComFiltros( [ FILTROS[ 2 ] ], {
		options: { 'userjs-atalaia': JSON.stringify( { filtros: { paginas: [ SEGUIDA ] } } ) }
	} );
	const { $ } = t;
	const antes = t.A.api.get;

	// A página seguida vem na mesma consulta
	t.A.api.get = function ( params ) {
		if ( params.prop === 'revisions' && /Atalaia-filtros/.test( params.titles || '' ) ) {
			assert.strictEqual( params.titles, PAGINA + '|' + SEGUIDA );
			return $.Deferred().resolve( { query: {
				normalized: [ { from: PAGINA, to: 'Usuário(a):Eu/Atalaia-filtros.json' } ],
				pages: [
					{ title: 'Usuário(a):Eu/Atalaia-filtros.json', revisions: [ { revid: 1, slots: { main: { content: JSON.stringify( [ FILTROS[ 2 ] ] ) } } } ] },
					{ title: SEGUIDA, revisions: [ { revid: 2, slots: { main: { content: JSON.stringify( { filtros: [ FILTROS[ 1 ] ] } ) } } } ] }
				]
			} } ).promise();
		}
		return antes.apply( this, arguments );
	};
	await t.iniciar();
	await t.ate( () => t.A.app.atual && t.A.app.atual.pagina === 'Spotify' );
	const spotify = t.A.app.atual;

	assert.strictEqual( spotify.fixado, true );

	$( '.atalaia-botao-filtros' ).trigger( 'click' );
	let $d = t.dialogo();

	assert.match( $d.find( '.atalaia-filtros-fonte' ).eq( 1 ).text(), /Lista seguida: Usuário\(a\):Outra/ );
	// Desliga o filtro da lista seguida (só para você) e salva
	$d.find( '.atalaia-filtro[data-chave="' + SEGUIDA + '#spotify"] input[type=checkbox]' ).prop( 'checked', false ).trigger( 'change' );
	t.botao( 'Salvar' ).trigger( 'click' );
	await t.ate( () => t.salvas.length > 0 );
	assert.deepStrictEqual( json( JSON.parse( t.salvas.pop()[ 1 ] ).filtros.desligados ), [ SEGUIDA + '#spotify' ] );
	assert.ok( !t.A.filtros.ativos().some( ( f ) => f.id === 'spotify' ) );
	assert.strictEqual( t.calls.filter( ( c ) => c.action === 'edit' ).length, 0, 'nada mudou na sua lista: nada é gravado' );
	// A edição deixa de ser fixada (e sai do topo)
	await t.ate( () => !spotify.fixado );
	assert.strictEqual( spotify.fixado, false );
	assert.strictEqual( $( '.atalaia-entrada-fixada' ).length, 0 );

	// JSON à mão: inválido mostra o erro; válido substitui a lista
	$( '.atalaia-botao-filtros' ).trigger( 'click' );
	t.dialogo().find( '.atalaia-filtros-json' ).trigger( 'click' );
	let $j = t.dialogo();

	assert.match( $j.find( 'textarea' ).val(), /"id": "vandalo"/ );
	$j.find( 'textarea' ).val( '{ "filtros": [ ' );
	t.botao( 'OK' ).trigger( 'click' );
	assert.match( t.dialogo().find( '.atalaia-erro' ).text(), /JSON inválido/ );
	$j = t.dialogo();
	$j.find( 'textarea' ).val( JSON.stringify( { filtros: [ { id: 'novatos', nome: 'Novatos', usuario: '.', edicoesMax: 50 } ] } ) );
	t.botao( 'OK' ).trigger( 'click' );
	$d = t.dialogo();
	assert.strictEqual( $d.find( '.atalaia-filtro-nome' ).first().text(), 'Novatos' );

	// Desligar tudo
	$d.find( '.atalaia-filtros-geral input[type=checkbox]' ).prop( 'checked', false );
	t.botao( 'Salvar' ).trigger( 'click' );
	await t.ate( () => t.calls.some( ( c ) => c.action === 'edit' ) );
	assert.match( t.calls.find( ( c ) => c.action === 'edit' ).text, /"id": "novatos"/ );
	assert.strictEqual( JSON.parse( t.salvas.pop()[ 1 ] ).filtros.ativo, false );
	assert.deepStrictEqual( json( t.A.filtros.ativos() ), [] );
} );

test( 'sem a página de filtros, nada muda; o editor testa com a edição aberta', async () => {
	const t = telaComFiltros( null );
	const { $ } = t;

	await t.iniciar();
	assert.strictEqual( t.A.app.atual.pagina, 'Brasil' );
	assert.strictEqual( $( '.atalaia-destaque' ).length, 0 );
	$( '.atalaia-botao-filtros' ).trigger( 'click' );
	assert.match( t.dialogo().text(), /Nenhum filtro ainda/ );
	t.dialogo().find( '.atalaia-filtros-novo' ).trigger( 'click' );
	const $e = t.dialogo();

	$e.find( 'textarea[data-campo=adicionado]' ).val( 'depois' );
	$e.find( '.atalaia-filtro-teste button' ).trigger( 'click' );
	await t.ate( () => /Casa|Não casa/.test( $e.find( '.atalaia-filtro-teste-resultado' ).text() ) );
	assert.strictEqual( $e.find( '.atalaia-filtro-teste-resultado' ).text(), 'Casa com a edição em "Brasil".' );
	$e.find( 'textarea[data-campo=adicionado]' ).val( 'antes' );
	$e.find( 'textarea[data-campo=removido]' ).val( 'antes' );
	$e.find( '.atalaia-filtro-teste button' ).trigger( 'click' );
	await t.ate( () => /Não casa/.test( $e.find( '.atalaia-filtro-teste-resultado' ).text() ) );
	assert.strictEqual( $e.find( '.atalaia-filtro-teste-resultado' ).text(), 'Não casa com a edição em "Brasil".' );
} );

test( 'demonstração: os filtros de exemplo destacam e fixam o spam', async () => {
	const t = criar( { pagina: APP, atalaiaConfig: { demo: true } } );
	const A2 = t.A;
	const futebol = () => [ A2.app.atual ].concat( A2.app.fila.itens ).filter( ( i ) => i && i.pagina === 'Futebol' )[ 0 ];

	await t.iniciar();
	assert.strictEqual( A2.filtros.ativos().length, 3 );
	// O spam de apostas chega na sexta edição (6 s depois): fixado e em vermelho
	A2.app.consulta.agora();
	await t.ate( () => {
		A2.app.consulta.agora();
		return futebol() && futebol().fixado;
	}, 12000 );
	assert.strictEqual( futebol().cor, 'vermelho' );
	assert.ok( A2.app.atual === futebol() || A2.app.fila.primeiro() === futebol() );
} );
