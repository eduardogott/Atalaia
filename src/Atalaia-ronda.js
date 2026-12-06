/**
 * Atalaia — integração com o Ronda
 *
 * Cada ferramenta funciona sozinha. Quando as duas estão instaladas:
 * - na tela do Atalaia, os módulos do Ronda (Informações, Manutenção, Propor
 *   eliminação, Bloquear…) viram ações da barra, como ícones, ao lado das do
 *   Atalaia. Quais aparecem e em que ordem se escolhe em "Personalizar a barra";
 * - a barra de ações pode ser a do próprio Ronda (modo 'ronda'), com o contexto da
 *   edição em análise (página, versões e usuário), no lugar dos ícones;
 * - o Avisar do Ronda (catálogo completo, prévia, pedidos) pode substituir o diálogo
 *   de avisos do Atalaia (opção ronda.avisar);
 * - nas demais páginas, a barra do Ronda ganha o botão Atalaia, que abre a fila numa
 *   faixa logo abaixo da barra (registrado pelo carregador, que só baixa o resto
 *   do Atalaia no primeiro clique). No Ronda 0.17.8 ou mais novo, o botão fica no
 *   menu Complementos da barra (ronda.addons.add); antes, direto na barra.
 *
 * Do lado do Ronda, a integração usa (desde a versão 0.16.0):
 *   ronda.mountToolbar( $container, ctx ) — monta a barra num contêiner, para um contexto;
 *   ronda.contextFor( { page, ns, oldId, newId, user } ) — contexto de um diff;
 *   ronda.useContext( ctx ) — troca o contexto usado pelos módulos;
 *   ronda.refreshToolbar() — remonta a barra depois de um módulo registrado tarde;
 *   ronda.HOST_PAGES — páginas em que a barra é montada por outra ferramenta.
 *   mw.hook( 'ronda.saved' ) — edições e reversões gravadas pelos botões do Ronda, que
 *     contam na sessão, nas estatísticas e na sugestão de proteção do Atalaia;
 *   ronda.addons.add( { id, label, title, source, isAvailable, open } ) (0.17.8) — o
 *     botão Atalaia no menu Complementos.
 * Com um Ronda mais antigo, só a reversão e o Avisar dele são usados.
 */
( function ( atalaia ) {
'use strict';

function R() {
	return window.ronda || null;
}

/** O Ronda está instalado e a integração ligada */
function ativo() {
	// Na demonstração, o Ronda fica de fora: os módulos dele usariam a wiki de verdade
	return !!R() && !!R().modules && atalaia.config.ronda.usar !== false && !( atalaia.demo && atalaia.demo.ativo );
}

/** Dá para montar a barra do Ronda dentro do Atalaia (Ronda 0.16.0 ou mais novo) */
function barraDisponivel() {
	return ativo() && typeof R().mountToolbar === 'function';
}

function usarAvisar() {
	return ativo() && atalaia.config.ronda.avisar !== false && !!R().getModule && !!R().getModule( 'avisar' );
}

/** Título sem o prefixo do domínio */
function semPrefixo( pagina, ns ) {
	return ns && pagina.indexOf( ':' ) > 0 ? pagina.slice( pagina.indexOf( ':' ) + 1 ) : pagina;
}

/** Contexto de diff do Ronda para a edição em análise */
function contexto( item ) {
	var r = R(),
		base = r.ctx || {};

	if ( typeof r.contextFor === 'function' ) {
		return r.contextFor( {
			page: item.pagina,
			ns: item.ns,
			oldId: item.oldRevid || null,
			newId: item.revid,
			user: item.usuario
		} );
	}
	return {
		type: 'diff',
		isRevision: false,
		ns: item.ns,
		action: 'view',
		special: false,
		page: item.pagina,
		title: semPrefixo( item.pagina, item.ns ),
		exists: true,
		isRedirect: false,
		isMainPage: false,
		oldId: item.oldRevid || null,
		newId: item.revid,
		targetUser: item.usuario,
		rights: base.rights || atalaia.rights
	};
}

function usarContexto( ctx ) {
	var r = R();

	if ( typeof r.useContext === 'function' ) {
		r.useContext( ctx );
	} else {
		r.ctx = ctx;
	}
}

/** Id da ação do Atalaia para um módulo do Ronda (há "eliminacao" comum e administrativa) */
function chave( m ) {
	return 'ronda-' + ( m.admin ? 'admin-' : '' ) + m.id;
}

/** Os módulos do Ronda como ações da barra do Atalaia */
function acoes() {
	if ( !ativo() ) {
		return [];
	}
	// Complementos (m.addon) são de outras ferramentas, como o próprio botão Atalaia
	return R().modules.filter( function ( m ) {
		return !m.hidden && !m.addon && m.id !== 'atalaia';
	} ).map( function ( m ) {
		var id = chave( m );

		return {
			id: id,
			label: m.label,
			title: m.title || '',
			icon: ( atalaia.icones || {} )[ id ] ? id : 'ronda',
			tipo: m.admin ? 'perigo' : undefined,
			grupo: 'ronda',
			origem: 'ronda',
			disponivel: function ( item ) {
				if ( !item ) {
					return false;
				}
				try {
					return !!m.isAvailable( contexto( item ) );
				} catch ( e ) {
					return false;
				}
			},
			executar: function ( item ) {
				function abre() {
					var ctx = contexto( item );

					usarContexto( ctx );
					m.open( ctx );
				}

				// O Reverter do Ronda passa pela mesma confirmação das contas de confiança
				if ( m.id === 'reverter' && atalaia.confirmarReversao ) {
					atalaia.confirmarReversao( item, abre );
				} else {
					abre();
				}
			}
		};
	} );
}

/**
 * Monta a barra do Ronda no contêiner, para a edição em análise.
 * @param {jQuery} $c
 * @param {Object} item
 * @param {boolean} oculta true = só os painéis aparecem (modo de ícones)
 */
function montarBarra( $c, item, oculta ) {
	var ctx = contexto( item );

	try {
		R().mountToolbar( $c, ctx );
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error( '[Atalaia] não foi possível montar a barra do Ronda', e );
		$c.empty();
		return;
	}
	usarContexto( ctx );
	$c.toggleClass( 'atalaia-ronda-oculta', !!oculta );
}

/**
 * Abre um módulo do Ronda (ex.: 'bloqueio') para a edição em análise.
 * @return {boolean} false se o Ronda não estiver ativo ou o módulo não valer para a edição
 */
function abrirModulo( item, id ) {
	var m = ativo() && R().getModule ? R().getModule( id ) : null,
		ctx;

	if ( !m ) {
		return false;
	}
	ctx = contexto( item );
	try {
		if ( !m.isAvailable( ctx ) ) {
			return false;
		}
	} catch ( e ) {
		return false;
	}
	usarContexto( ctx );
	m.open( ctx );
	return true;
}

/** Abre o Avisar do Ronda para o usuário da edição, com um aviso já marcado */
function abrirAvisar( item, pre ) {
	var ctx = $.extend( contexto( item ), pre ? { preselect: pre } : {} );

	usarContexto( ctx );
	R().getModule( 'avisar' ).open( ctx );
	if ( atalaia.app ) {
		atalaia.app.status( item, '', atalaia.msg( 'ronda-avisar-aberto' ) );
	}
}

/** Faixa do botão Atalaia na barra do Ronda (chamado pelo carregador) */
function abrirFaixa( $painel ) {
	return atalaia.iniciar().then( function () {
		if ( atalaia.app && atalaia.app.modo === 'faixa' && $.contains( $painel[ 0 ], atalaia.app.$root[ 0 ] ) ) {
			return atalaia.app;
		}
		return atalaia.montar( 'faixa', $painel );
	} );
}

atalaia.ronda = {
	ativo: ativo,
	barraDisponivel: barraDisponivel,
	usarAvisar: usarAvisar,
	contexto: contexto,
	acoes: acoes,
	montarBarra: montarBarra,
	abrirAvisar: abrirAvisar,
	abrirModulo: abrirModulo,
	abrirFaixa: abrirFaixa,
	gravou: gravouNoRonda
};

/**
 * O que o Ronda gravou (hook ronda.saved, Ronda 0.16.0): reversões da página em análise
 * e edições na discussão do usuário dela contam na sessão, nas estatísticas e na
 * sugestão de proteção, como as feitas pelos ícones do Atalaia. Não muda de edição:
 * o Ronda pode seguir com o Avisar depois de reverter.
 */
function gravouNoRonda( d ) {
	var app = atalaia.app,
		item = app && app.atual,
		reversao, aviso;

	if ( !item || !d || d.undoing || !ativo() ) {
		return;
	}
	reversao = d.title === item.pagina && ( d.action === 'rollback' || !!d.undo ) &&
		( !d.user || d.user === item.usuario );
	aviso = d.action === 'edit' && d.title === atalaia.discussao( item.usuario );
	if ( reversao ) {
		item.revertido = true;
		mw.hook( 'atalaia.feito' ).fire( { tipo: 'reversao', titulo: item.pagina, usuario: item.usuario, revid: d.newrevid,
			detalhe: atalaia.msg( 'ronda-pelo-ronda' ), horario: Date.now() } );
		app.contar( item, 'reverter' );
		app.status( item, 'ok', atalaia.msg( 'ronda-revertido-pelo-ronda' ) );
		if ( atalaia.protecao ) {
			atalaia.protecao.sugerir( item );
		}
	} else if ( aviso ) {
		mw.hook( 'atalaia.feito' ).fire( { tipo: 'aviso', titulo: d.title, usuario: item.usuario, revid: d.newrevid,
			detalhe: atalaia.msg( 'ronda-pelo-ronda' ), horario: Date.now() } );
		app.contar( item, 'avisar' );
	}
}

mw.hook( 'ronda.saved' ).add( gravouNoRonda );

// O Ronda pode terminar de carregar depois do Atalaia: a barra ganha as ações dele
mw.hook( 'ronda.ready' ).add( function () {
	if ( atalaia.app ) {
		atalaia.app.renderBarra();
	}
} );

}( window.atalaia ) );
