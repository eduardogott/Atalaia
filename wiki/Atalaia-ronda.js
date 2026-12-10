// @target Usuário:Hyperxzy/Scripts/Atalaia-loader.js
// Atalaia — integração com o Ronda
// Documentação: [[Usuário:Hyperxzy/Atalaia]]
// Código-fonte: https://github.com/eduardogott/Atalaia
// Inspirado no Huggle e no [[:m:User:Krinkle/Tools/Real-Time Recent Changes|RTRC]]; integra-se ao [[Usuário:Little Sunshine/Ronda|Ronda]]
// Ícones: Codex (Wikimedia Foundation, licença MIT)
// [[Usuário:Hyperxzy/Scripts/Atalaia-loader.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-mensagens.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-core.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-icones.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-catalogo.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-fila.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-filtros.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-acoes.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-interface.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-blocos.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-demo.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia-ronda.js]]
// [[Usuário:Hyperxzy/Scripts/Atalaia.css]]
//<nowiki>
( function ( atalaia ) {
'use strict';

function R() {
	return window.ronda || null;
}

function ativo() {
	return !!R() && !!R().modules && atalaia.config.ronda.usar !== false && !( atalaia.demo && atalaia.demo.ativo );
}

function barraDisponivel() {
	return ativo() && typeof R().mountToolbar === 'function';
}

function usarAvisar() {
	return ativo() && atalaia.config.ronda.avisar !== false && !!R().getModule && !!R().getModule( 'avisar' );
}

function semPrefixo( pagina, ns ) {
	return ns && pagina.indexOf( ':' ) > 0 ? pagina.slice( pagina.indexOf( ':' ) + 1 ) : pagina;
}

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

function chave( m ) {
	return 'ronda-' + ( m.admin ? 'admin-' : '' ) + m.id;
}

function acoes() {
	if ( !ativo() ) {
		return [];
	}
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

				if ( m.id === 'reverter' && atalaia.confirmarReversao ) {
					atalaia.confirmarReversao( item, abre );
				} else {
					abre();
				}
			}
		};
	} );
}

function montarBarra( $c, item, oculta ) {
	var ctx = contexto( item );

	try {
		R().mountToolbar( $c, ctx );
	} catch ( e ) {
		console.error( '[Atalaia] não foi possível montar a barra do Ronda', e );
		$c.empty();
		return;
	}
	usarContexto( ctx );
	$c.toggleClass( 'atalaia-ronda-oculta', !!oculta );
}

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

function abrirAvisar( item, pre ) {
	var ctx = $.extend( contexto( item ), pre ? { preselect: pre } : {} );

	usarContexto( ctx );
	R().getModule( 'avisar' ).open( ctx );
	if ( atalaia.app ) {
		atalaia.app.status( item, '', atalaia.msg( 'ronda-avisar-aberto' ) );
	}
}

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

mw.hook( 'ronda.ready' ).add( function () {
	if ( atalaia.app ) {
		atalaia.app.renderBarra();
	}
} );

}( window.atalaia ) );
//</nowiki>
