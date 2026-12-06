'use strict';

/*
 * Integração com o Ronda. Cada ferramenta funciona sozinha; juntas:
 * - os módulos do Ronda viram ações (ícones) da barra do Atalaia;
 * - a barra pode ser a do próprio Ronda (modo 'ronda');
 * - o Avisar do Ronda substitui o diálogo do Atalaia (opção ronda.avisar);
 * - o carregador põe o botão Atalaia na barra do Ronda, nas outras páginas.
 * Os primeiros testes usam um Ronda falso; os últimos, o código real do Ronda
 * (RONDA_SRC ou ../ronda/src), e são pulados se ele não estiver disponível.
 */
const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar, rc, temRonda } = require( './ambiente.js' );

const APP = 'Especial:Página_em_branco/Atalaia';

/** Ronda mínimo, com a API de integração da 0.16.0 */
function rondaFalso( registro ) {
	return function ( w, $ ) {
		const r = {
			version: '0.16.0',
			ctx: { rights: [ 'edit', 'rollback' ] },
			modules: [],
			registerModule: ( m ) => r.modules.push( m ),
			getModule: ( id ) => r.modules.find( ( m ) => m.id === id ) || null,
			contextFor: ( o ) => ( { type: 'diff', page: o.page, ns: o.ns, oldId: o.oldId, newId: o.newId, targetUser: o.user, rights: r.ctx.rights } ),
			useContext: ( ctx ) => {
				r.ctx = ctx;
			},
			mountToolbar: ( $c, ctx ) => {
				registro.montagens.push( ctx );
				$c.empty().append( $( '<div id="ronda-toolbar"><span class="ronda-brand">Ronda</span></div>' ).append(
					r.modules.filter( ( m ) => !m.hidden && m.isAvailable( ctx ) ).map( ( m ) => $( '<button class="ronda-btn">' ).addClass( 'ronda-btn-' + m.id ).text( m.label ) ) ) );
				return $c.children();
			},
			refreshToolbar: () => registro.atualizacoes++,
			ui: { togglePanel: ( id, build ) => {
				const $p = $( '<div class="ronda-userpanel"></div>' ).appendTo( 'body' );

				build( $p );
				return $p;
			} }
		};

		r.registerModule( { id: 'avisar', label: 'Avisar', order: 6, isAvailable: ( c ) => !!c.targetUser, open: ( c ) => registro.abertos.push( [ 'avisar', c ] ) } );
		r.registerModule( { id: 'reverter', label: 'Reverter', order: 4, isAvailable: ( c ) => !!c.oldId && !!c.targetUser, open: ( c ) => registro.abertos.push( [ 'reverter', c ] ) } );
		r.registerModule( { id: 'info', label: 'Informações', order: 1, isAvailable: () => true, open: ( c ) => registro.abertos.push( [ 'info', c ] ) } );
		r.registerModule( { id: 'bloqueio', admin: true, label: 'Bloquear', order: 40, isAvailable: () => false, open: () => {} } );
		r.registerModule( { id: 'rapida', hidden: true, label: 'ER', isAvailable: () => true, open: () => {} } );
		return r;
	};
}

function registro() {
	return { montagens: [], abertos: [], atualizacoes: 0 };
}

test( 'sem o Ronda: só as ações do Atalaia e nada quebra', async () => {
	const amb = criar( { pagina: APP, rc: [ rc() ] } );

	await amb.iniciar();
	assert.strictEqual( amb.A.ronda.ativo(), false );
	assert.strictEqual( amb.$( '.atalaia-de-ronda' ).length, 0 );
	assert.strictEqual( amb.$( '.atalaia-ronda' ).children().length, 0 );
	amb.A.app.personalizar();
	assert.strictEqual( amb.dialogo().find( 'option[value=ronda]' ).prop( 'disabled' ), true );
} );

test( 'módulos do Ronda viram ícones (desligados até o usuário escolher) e abrem com o contexto da edição', async () => {
	const reg = registro();
	const amb = criar( { pagina: APP, rc: [ rc() ], ronda: rondaFalso( reg ) } );
	const { $ } = amb;

	await amb.iniciar();
	const ids = amb.A.interface.itensBarra().map( ( i ) => i.acao.id + ( i.ativo ? '' : '(off)' ) );

	assert.ok( ids.includes( 'ronda-info(off)' ) );
	assert.ok( ids.includes( 'ronda-avisar(off)' ) );
	assert.ok( ids.includes( 'ronda-admin-bloqueio(off)' ) );
	assert.ok( !ids.some( ( i ) => /^ronda-.*rapida/.test( i ) ) );

	// A barra do Ronda fica montada, escondida, para os painéis
	assert.strictEqual( reg.montagens.pop().page, 'Brasil' );
	assert.ok( $( '.atalaia-ronda' ).hasClass( 'atalaia-ronda-oculta' ) );

	// Liga "Informações" do Ronda e dá a ela uma tecla
	await amb.A.salvarPreferencias( {
		'barra.itens': amb.A.interface.itensBarra().map( ( i ) => ( { id: i.acao.id, ativo: i.ativo || i.acao.id === 'ronda-info' } ) ),
		atalhos: { 'ronda-info': 'n' }
	} );
	amb.A.app.renderBarra();
	const $b = $( '.atalaia-botao-ronda-info' );

	assert.strictEqual( $b.length, 1 );
	assert.ok( $b.hasClass( 'atalaia-de-ronda' ) );
	assert.match( $b.attr( 'title' ), /^Informações \(N\)/ );
	assert.strictEqual( $b.find( 'svg' ).length, 1 );
	amb.tecla( 'n' );
	const [ id, ctx ] = reg.abertos.pop();

	assert.strictEqual( id, 'info' );
	assert.strictEqual( ctx.page, 'Brasil' );
	assert.strictEqual( ctx.targetUser, '200.1.2.3' );
	assert.strictEqual( ctx.newId, 101 );
	assert.strictEqual( ctx.oldId, 100 );
} );

test( 'modo "barra do Ronda": a barra dele no lugar dos ícones (com anterior/próxima)', async () => {
	const reg = registro();
	const amb = criar( { pagina: APP, rc: [ rc() ], ronda: rondaFalso( reg ), atalaiaConfig: { barra: { modo: 'ronda' } } } );
	const { $ } = amb;

	await amb.iniciar();
	assert.ok( !$( '.atalaia-ronda' ).hasClass( 'atalaia-ronda-oculta' ) );
	assert.strictEqual( $( '.atalaia-ronda .ronda-btn-avisar' ).length, 1 );
	assert.deepStrictEqual( $( '.atalaia-barra .atalaia-botao' ).map( function () {
		return this.className.match( /atalaia-botao-([a-z-]+)/ )[ 1 ];
	} ).get().join( ' ' ), 'anterior proxima' );
} );

test( 'Avisar: o do Ronda, com o aviso de vandalismo já marcado depois da reversão', async () => {
	const reg = registro();
	const amb = criar( { pagina: APP, rc: [ rc() ], ronda: rondaFalso( reg ) } );

	await amb.iniciar();
	amb.A.app.executar( amb.A.acao( 'reverter-vandalismo' ) );
	await amb.ate( () => reg.abertos.length > 0 );
	assert.strictEqual( amb.calls.length, 1 ); // só a reversão: o aviso fica com o Ronda
	const [ id, ctx ] = reg.abertos.pop();

	assert.strictEqual( id, 'avisar' );
	assert.strictEqual( ctx.preselect, 'vandalismo' );
	assert.strictEqual( ctx.targetUser, '200.1.2.3' );

	// Com a opção desligada, volta o diálogo do Atalaia
	amb.A.config.ronda.avisar = false;
	amb.A.app.mostrar( amb.A.app.atual );
	amb.A.app.executar( amb.A.acao( 'avisar' ) );
	assert.strictEqual( amb.dialogo().find( '.ui-dialog-title' ).text(), 'Avisar 200.1.2.3' );
} );

test( 'carregador: botão Atalaia na barra do Ronda, que abre a fila numa faixa', async () => {
	const reg = registro();
	const amb = criar( { carregador: true, ronda: rondaFalso( reg ) } );

	// Menu Ferramentas
	await amb.ate( () => amb.$( '#t-atalaia a' ).length > 0 );
	assert.strictEqual( amb.$( '#t-atalaia a' ).attr( 'href' ), '/wiki/Special%3ABlankPage%2FAtalaia' );

	amb.w.mw.hook( 'ronda.ready' ).fire( amb.w.ronda );
	const mod = amb.w.ronda.getModule( 'atalaia' );

	assert.ok( mod );
	assert.strictEqual( reg.atualizacoes, 1 );
	// Sem os arquivos na wiki simulada, o clique mostra a falha sem quebrar
	mod.open();
	await amb.ate( () => /Não foi possível/.test( amb.$( '.atalaia-faixa-ronda' ).text() ) );
	assert.match( amb.$( '.atalaia-faixa-ronda' ).text(), /Não foi possível carregar o Atalaia/ );
} );

test( 'carregador: com o Ronda 0.17.8 ou mais novo, o botão Atalaia vai para o menu Complementos', async () => {
	const reg = registro();
	const adicionados = [];
	const amb = criar( { carregador: true, ronda: ( w, $ ) => {
		const r = rondaFalso( reg )( w, $ );

		r.addons = { add: ( def ) => {
			adicionados.push( def );
			r.modules.push( Object.assign( { addon: true }, def ) );
			return true;
		} };
		return r;
	} } );

	await amb.ate( () => amb.$( '#t-atalaia a' ).length > 0 );
	amb.w.mw.hook( 'ronda.ready' ).fire( amb.w.ronda );
	assert.strictEqual( adicionados.length, 1 );
	assert.strictEqual( adicionados[ 0 ].id, 'atalaia' );
	assert.strictEqual( adicionados[ 0 ].source, 'Atalaia' );
	// Sem registerModule direto nem refreshToolbar: o Ronda cuida da barra
	assert.strictEqual( reg.atualizacoes, 0 );
	assert.ok( amb.w.ronda.getModule( 'atalaia' ).addon );
	// Disparado de novo, não registra duas vezes
	amb.w.mw.hook( 'ronda.ready' ).fire( amb.w.ronda );
	assert.strictEqual( adicionados.length, 1 );
} );

test( 'complementos do Ronda (de outras ferramentas) não viram ícones do Atalaia', async () => {
	const reg = registro();
	const amb = criar( { pagina: APP, rc: [ rc() ], ronda: rondaFalso( reg ) } );

	amb.w.ronda.registerModule( { id: 'outra', addon: true, label: 'Outra', isAvailable: () => true, open: () => {} } );
	await amb.ate( () => amb.A.app && amb.A.app.atual );
	assert.ok( !amb.A.ronda.acoes().some( ( a ) => a.id === 'ronda-outra' ) );
	assert.ok( amb.A.ronda.acoes().some( ( a ) => a.id === 'ronda-avisar' ) );
} );

test( 'carregador: com ronda.botao desligado, nada na barra do Ronda', async () => {
	const reg = registro();
	const amb = criar( { carregador: true, ronda: rondaFalso( reg ), options: { 'userjs-atalaia': JSON.stringify( { ronda: { botao: false } } ) } } );

	amb.w.mw.hook( 'ronda.ready' ).fire( amb.w.ronda );
	assert.strictEqual( amb.w.ronda.getModule( 'atalaia' ), null );
} );

test( 'faixa: a tela compacta monta dentro do painel do Ronda', async () => {
	const reg = registro();
	const amb = criar( { rc: [ rc() ], ronda: rondaFalso( reg ) } );
	const $p = amb.$( '<div class="ronda-userpanel"></div>' ).appendTo( 'body' );

	await amb.A.ronda.abrirFaixa( $p );
	await amb.ate( () => amb.A.app && amb.A.app.atual );
	assert.strictEqual( $p.find( '.atalaia-modo-faixa' ).length, 1 );
	assert.strictEqual( $p.find( '.atalaia-botao-topo[href]' ).attr( 'href' ), '/wiki/Special%3ABlankPage%2FAtalaia' );
	assert.strictEqual( amb.A.app.atual.pagina, 'Brasil' );
	// Na faixa, a barra do Ronda da página fica onde está: nada é montado de novo e os
	// módulos dele não viram ícones
	assert.strictEqual( reg.montagens.length, 0 );
	assert.strictEqual( $p.find( '.atalaia-de-ronda' ).length, 0 );
	assert.ok( !amb.A.interface.itensBarra( 'faixa' ).some( ( i ) => i.acao.origem === 'ronda' ) );
	// Na faixa, as teclas só valem com o foco dentro dela
	amb.tecla( 'r' );
	await amb.esperar( 20 );
	assert.strictEqual( amb.calls.length, 0 );
	amb.tecla( 'r', $p.find( '.atalaia-lista' )[ 0 ] );
	await amb.ate( () => amb.calls.length > 0 );
	assert.strictEqual( amb.calls[ 0 ].action, 'edit' );
	assert.strictEqual( amb.calls[ 0 ].title, 'Brasil' );
} );

/* ---------------- Com o código real do Ronda ---------------- */

test( 'o que o Ronda grava (ronda.saved) conta na sessão do Atalaia, sem trocar de edição', async () => {
	const reg = registro();
	const amb = criar( { pagina: APP, rc: [ rc(), rc( { rcid: 2, revid: 201, old_revid: 200, title: 'Lisboa' } ) ], ronda: rondaFalso( reg ) } );
	const { $ } = amb;

	await amb.iniciar();
	const atual = amb.A.app.atual;
	const hook = ( d ) => amb.w.mw.hook( 'ronda.saved' ).fire( d );

	// Reversão de outra página: não é a edição em análise
	hook( { action: 'rollback', title: 'Outra', newrevid: 9, user: atual.usuario } );
	assert.strictEqual( amb.A.app.contas.revertidas, 0 );
	// Reversão da página em análise, pelo Ronda
	hook( { action: 'rollback', title: atual.pagina, newrevid: 900, oldrevid: atual.revid, user: atual.usuario, summary: 'x' } );
	assert.strictEqual( amb.A.app.contas.revertidas, 1 );
	assert.ok( atual.revertido );
	assert.strictEqual( amb.A.app.atual, atual ); // continua na mesma edição (o Ronda pode abrir o Avisar)
	await amb.ate( () => /\(pelo Ronda\)/.test( $( '.atalaia-bloco[data-id=sessao]' ).text() ) );
	assert.match( $( '.atalaia-bloco[data-id=sessao]' ).text(), new RegExp( 'Reverteu ' + atual.usuario + ' em ' + atual.pagina ) );
	// Aviso na discussão do usuário
	hook( { action: 'edit', title: amb.A.discussao( atual.usuario ), newrevid: 901 } );
	assert.strictEqual( amb.A.app.contas.avisos, 1 );
	// O desfazer do próprio Ronda não conta
	hook( { action: 'edit', title: atual.pagina, undo: 900, newrevid: 902, undoing: true } );
	assert.strictEqual( amb.A.app.contas.revertidas, 1 );
} );

test( 'Reverter do Ronda (ícone) pede confirmação para contas de confiança', async () => {
	const reg = registro();
	const amb = criar( { pagina: APP, rc: [ rc( { user: 'Fulana', anon: false } ) ], ronda: rondaFalso( reg ),
		usuarios: { Fulana: { editcount: 9000, groups: [ '*', 'user', 'rollbacker' ] } } } );

	await amb.iniciar();
	amb.A.app.executar( amb.A.ronda.acoes().filter( ( a ) => a.id === 'ronda-reverter' )[ 0 ] );
	await amb.ate( () => amb.botao( 'Reverter' ).length );
	assert.match( amb.dialogo().text(), /Fulana é reversor\(a\)/ );
	assert.strictEqual( reg.abertos.length, 0 );
	amb.botao( 'Reverter' ).trigger( 'click' );
	assert.strictEqual( reg.abertos.pop()[ 0 ], 'reverter' );
} );

const real = { skip: temRonda() ? false : 'código do Ronda não encontrado (defina RONDA_SRC)' };

test( 'Ronda real: barra montada na tela do Atalaia, com Reverter e Avisar do diff', real, async () => {
	const amb = criar( { pagina: APP, rc: [ rc() ], ronda: true, atalaiaConfig: { barra: { modo: 'ronda' } } } );
	const { $ } = amb;

	await amb.iniciar();
	await amb.esperar( 50 );
	const R = amb.w.ronda;

	if ( typeof R.mountToolbar !== 'function' ) {
		return; // Ronda anterior à 0.16.0
	}
	// Na página hospedeira, nada no topo: a única barra é a de dentro do Atalaia
	assert.strictEqual( $( '#ronda-toolbar' ).length, 1 );
	assert.strictEqual( $( '.atalaia-ronda #ronda-toolbar' ).length, 1 );
	assert.strictEqual( $( '.atalaia-ronda .ronda-btn-reverter' ).length, 1 );
	assert.strictEqual( $( '.atalaia-ronda .ronda-btn-avisar' ).length, 1 );
	assert.strictEqual( R.ctx.page, 'Brasil' );
	assert.strictEqual( R.ctx.targetUser, '200.1.2.3' );
	// Os módulos do Ronda também estão na lista de ícones
	assert.ok( amb.A.interface.itensBarra().some( ( i ) => i.acao.id === 'ronda-reverter' ) );
} );

test( 'Ronda real: o botão Atalaia aparece na barra já montada de uma página comum', real, async () => {
	const amb = criar( { carregador: true, ronda: true, pagina: 'Brasil' } );

	await amb.esperar( 80 );
	if ( typeof amb.w.ronda.refreshToolbar !== 'function' ) {
		return;
	}
	assert.strictEqual( amb.$( '#ronda-toolbar .ronda-btn-atalaia' ).length, 1 );
	// Ronda 0.17.8 ou mais novo: no menu Complementos, escondido até ele ser aberto
	if ( amb.w.ronda.addons ) {
		const $menu = amb.$( '#ronda-toolbar .ronda-btn-complementos' );

		assert.strictEqual( $menu.length, 1 );
		assert.ok( amb.$( '#ronda-toolbar .ronda-btn-atalaia' ).hasClass( 'ronda-btn-addon-item' ) );
		assert.strictEqual( amb.w.ronda.addons.list()[ 0 ].source, 'Atalaia' );
	}
} );

test( 'Ronda real: reversão gravada pelo Ronda entra na sessão do Atalaia', real, async () => {
	const amb = criar( { pagina: APP, rc: [ rc() ], ronda: true,
		onPost: ( p ) => ( p.action === 'rollback' ? { rollback: { title: p.title, revid: 777, last_revid: 101 } } : undefined ) } );

	await amb.iniciar();
	await amb.esperar( 50 );
	await amb.w.ronda.api.postWithToken( 'rollback', { action: 'rollback', title: 'Brasil', user: '200.1.2.3', summary: 'Revertidas' } );
	await amb.ate( () => amb.A.app.contas.revertidas === 1 );
	assert.match( amb.$( '.atalaia-bloco[data-id=sessao]' ).text(), /Reverteu 200\.1\.2\.3 em Brasil \(pelo Ronda\)/ );
} );
