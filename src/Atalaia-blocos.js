/**
 * Atalaia — blocos
 *
 * A coluna da direita da tela cheia, como os painéis do Huggle: blocos que se
 * abrem e fecham, recolhem, mudam de altura (arrastando a divisória entre eles), de
 * ordem (arrastando o título) e de largura (arrastando a borda esquerda da coluna).
 * O arranjo fica nas preferências (config.blocos e config.blocosLargura).
 *
 * Blocos de fábrica:
 * - Usuário: conta, edições, grupos, bloqueio atual e anteriores, edições revertidas,
 *   filtro de abusos e avisos recentes. Esses dados também entram na pontuação;
 * - Pontuação: cada parcela da pontuação da edição;
 * - Página: proteção, vigilantes e as últimas edições da página;
 * - Contribuições: as últimas contribuições do usuário, com as revertidas marcadas;
 * - Sessão: o que você fez nesta sessão, com "desfazer" para as edições.
 *
 * Outros blocos: atalaia.blocos.registrar( { id, titulo, icone, render( $corpo, app, item ) } ).
 */
( function ( atalaia ) {
'use strict';

var DIA = 864e5,
	registro = [],
	sessao = [],
	salvarDepois = null;

function cfg() {
	return atalaia.config;
}

function el( tag, cls, texto ) {
	var $e = $( '<' + tag + '></' + tag + '>' );

	if ( cls ) {
		$e.addClass( cls );
	}
	if ( texto !== undefined && texto !== null ) {
		$e.text( texto );
	}
	return $e;
}

function link( texto, titulo, params, cls ) {
	return $( '<a target="_blank" rel="noopener"></a>' ).attr( 'href', mw.util.getUrl( titulo, params ) ).text( texto ).addClass( cls || '' );
}

function data( ts ) {
	var d = new Date( ts );

	return isNaN( d ) ? '' : d.toLocaleDateString();
}

function hora( ts ) {
	var d = new Date( ts );

	return isNaN( d ) ? '' : ( '0' + d.getHours() ).slice( -2 ) + ':' + ( '0' + d.getMinutes() ).slice( -2 );
}

function quando( ts ) {
	var d = new Date( ts ),
		hoje = new Date();

	if ( isNaN( d ) ) {
		return '';
	}
	return d.toDateString() === hoje.toDateString() ? hora( ts ) : data( ts );
}

function delta( n ) {
	return ( n > 0 ? '+' : n < 0 ? '−' : '±' ) + Math.abs( n ).toLocaleString();
}

/** Linha "rótulo: valor" do bloco */
function campo( rotulo, $valor ) {
	return el( 'div', 'atalaia-bloco-campo' ).append( el( 'span', 'atalaia-bloco-rotulo', rotulo ), el( 'span', 'atalaia-bloco-valor' ).append( $valor ) );
}

function pilula( texto, tipo ) {
	return el( 'span', 'atalaia-pilula' + ( tipo ? ' atalaia-pilula-' + tipo : '' ), texto );
}

function vazio( texto ) {
	return el( 'p', 'atalaia-bloco-vazio', texto );
}

/* ================================================================== *
 * Registro e arranjo
 * ================================================================== */

function registrar( def ) {
	registro = registro.filter( function ( b ) {
		return b.id !== def.id;
	} );
	registro.push( def );
}

function definicao( id ) {
	return registro.filter( function ( b ) {
		return b.id === id;
	} )[ 0 ] || null;
}

/** Coluna padrão de um bloco (a do catálogo; a Fila fica à esquerda, os demais à direita) */
function colunaPadrao( id ) {
	var c = atalaia.catalogo.blocos.filter( function ( b ) {
		return b.id === id;
	} )[ 0 ];

	return c && c.coluna ? c.coluna : ( id === 'fila' ? 'esquerda' : 'direita' );
}

/** Arranjo atual: [ { id, coluna, aberto, recolhido, altura } ], com os blocos novos no fim */
function arranjo() {
	var salvo = cfg().blocos || atalaia.catalogo.blocos,
		res = [],
		vistos = {};

	salvo.forEach( function ( b ) {
		if ( definicao( b.id ) && !vistos[ b.id ] ) {
			vistos[ b.id ] = true;
			res.push( $.extend( { aberto: true, recolhido: false, altura: null, coluna: colunaPadrao( b.id ) }, b ) );
		}
	} );
	registro.forEach( function ( d ) {
		if ( !vistos[ d.id ] ) {
			// Blocos fixos (a Fila) nunca ficam de fora
			res.push( { id: d.id, aberto: !!d.fixo, recolhido: false, altura: null, coluna: colunaPadrao( d.id ) } );
		}
	} );
	res.forEach( function ( b ) {
		if ( definicao( b.id ).fixo ) {
			b.aberto = true;
		}
		if ( b.coluna !== 'esquerda' && b.coluna !== 'direita' ) {
			b.coluna = colunaPadrao( b.id );
		}
	} );
	return res;
}

function salvarArranjo( lista ) {
	cfg().blocos = lista;
	clearTimeout( salvarDepois );
	salvarDepois = setTimeout( function () {
		atalaia.salvarPreferencias( { blocos: lista, blocosLargura: cfg().blocosLargura, blocosLarguraEsquerda: cfg().blocosLarguraEsquerda } );
	}, 600 );
}

/** Lê o arranjo a partir do DOM (coluna, ordem e alturas) e grava */
function lerArranjo( app ) {
	var antigo = {},
		lista = [];

	arranjo().forEach( function ( b ) {
		antigo[ b.id ] = b;
	} );
	[ 'esquerda', 'direita' ].forEach( function ( lado ) {
		app.$colunas[ lado ].children( '.atalaia-bloco' ).each( function () {
			var id = this.getAttribute( 'data-id' ),
				b = $.extend( {}, antigo[ id ], { coluna: lado } );

			// A altura é guardada como peso: a coluna é repartida na proporção dos pesos
			b.altura = parseFloat( this.style.flexGrow ) > 0 ? Math.round( parseFloat( this.style.flexGrow ) ) : null;
			lista.push( b );
			delete antigo[ id ];
		} );
	} );
	Object.keys( antigo ).forEach( function ( id ) {
		lista.push( antigo[ id ] );
	} );
	salvarArranjo( lista );
}

/* ================================================================== *
 * Montagem
 * ================================================================== */

var LARGURA = {
	esquerda: { chave: 'blocosLarguraEsquerda', padrao: 300, variavel: '--atalaia-esquerda-largura' },
	direita: { chave: 'blocosLargura', padrao: 340, variavel: '--atalaia-blocos-largura' }
};

function aplicarLargura( app ) {
	[ 'esquerda', 'direita' ].forEach( function ( lado ) {
		var l = LARGURA[ lado ],
			w = Math.max( 220, Math.min( 680, Number( cfg()[ l.chave ] ) || l.padrao ) );

		app.$root.css( l.variavel, w + 'px' );
	} );
}

/** Arrastar a borda interna da coluna (a que fica do lado do painel) muda a largura */
function alcaLargura( app, lado ) {
	var $alca = el( 'div', 'atalaia-blocos-alca atalaia-blocos-alca-' + lado )
		.attr( { role: 'separator', 'aria-orientation': 'vertical', title: atalaia.msg( 'blocos-largura' ) } );

	$alca.on( 'mousedown', function ( e ) {
		var x0 = e.clientX,
			w0 = app.$colunas[ lado ].outerWidth(),
			l = LARGURA[ lado ];

		e.preventDefault();
		$( document ).on( 'mousemove.atalaia-largura', function ( ev ) {
			var dx = lado === 'direita' ? x0 - ev.clientX : ev.clientX - x0;

			cfg()[ l.chave ] = Math.round( Math.max( 220, Math.min( 680, w0 + dx ) ) );
			aplicarLargura( app );
		} ).on( 'mouseup.atalaia-largura', function () {
			$( document ).off( '.atalaia-largura' );
			salvarArranjo( arranjo() );
		} );
	} );
	return $alca;
}

/**
 * Peso de um bloco na coluna. Os blocos repartem a altura da coluna na proporção dos
 * pesos (flex-grow, com base 0): sempre a ocupam inteira e nunca passam do fim da
 * janela, e quando um bloco sai, os que ficam crescem para ocupar o lugar dele.
 */
function pesar( $bloco, peso ) {
	$bloco.css( 'flex', peso ? Math.max( 1, Math.round( peso ) ) + ' 1 0px' : '' );
}

/** Divisória entre dois blocos: arrastar passa altura de um para o outro */
function divisoria( app ) {
	var $d = el( 'div', 'atalaia-bloco-divisoria' ).attr( { role: 'separator', 'aria-orientation': 'horizontal', title: atalaia.msg( 'blocos-altura' ) } );

	$d.on( 'mousedown', function ( e ) {
		var $acima = $d.prevAll( '.atalaia-bloco' ).not( '.atalaia-bloco-recolhido' ).first(),
			$abaixo = $d.nextAll( '.atalaia-bloco' ).not( '.atalaia-bloco-recolhido' ).first(),
			y0 = e.clientY,
			h0, h1;

		if ( !$acima.length || !$abaixo.length ) {
			return;
		}
		e.preventDefault();
		// Congela todos os blocos da coluna na altura atual (em px, como pesos): só os dois
		// vizinhos da divisória mudam
		$d.parent().children( '.atalaia-bloco' ).not( '.atalaia-bloco-recolhido' ).map( function () {
			return { $b: $( this ), h: $( this ).outerHeight() }; // mede todos antes de mudar algum
		} ).get().forEach( function ( x ) {
			pesar( x.$b, x.h );
		} );
		h0 = $acima.outerHeight();
		h1 = $abaixo.outerHeight();
		$( document ).on( 'mousemove.atalaia-altura', function ( ev ) {
			var minimo = 48,
				dy = Math.max( minimo - h0, Math.min( h1 - minimo, ev.clientY - y0 ) );

			pesar( $acima, h0 + dy );
			pesar( $abaixo, h1 - dy );
		} ).on( 'mouseup.atalaia-altura', function () {
			$( document ).off( '.atalaia-altura' );
			lerArranjo( app );
		} );
	} );
	return $d;
}

function limparAlvos( app ) {
	app.$root.find( '.atalaia-bloco' ).removeClass( 'atalaia-alvo-antes atalaia-alvo-depois' );
	app.$root.find( '.atalaia-coluna' ).removeClass( 'atalaia-coluna-alvo' );
}

/** Um bloco: título arrastável (também para a outra coluna), recolher, trocar de lado e fechar */
function moldura( app, b ) {
	var d = definicao( b.id ),
		outro = b.coluna === 'esquerda' ? 'direita' : 'esquerda',
		$bloco = el( 'section', 'atalaia-bloco atalaia-bloco-' + b.id ).attr( 'data-id', b.id ).toggleClass( 'atalaia-bloco-recolhido', !!b.recolhido ),
		$cab = el( 'header', 'atalaia-bloco-cab' ).attr( 'draggable', 'true' ),
		$corpo = el( 'div', 'atalaia-bloco-corpo' );

	if ( b.altura && !b.recolhido ) {
		pesar( $bloco, b.altura );
	}
	$cab.append(
		el( 'span', 'atalaia-bloco-arrastar' ).attr( 'aria-hidden', 'true' ).append( atalaia.icone( 'arrastar' ) ),
		el( 'span', 'atalaia-bloco-titulo', atalaia.msg( d.titulo ) ),
		atalaia.pressionavel( el( 'span', 'atalaia-bloco-botao atalaia-bloco-lado' ).attr( 'title', atalaia.msg( outro === 'esquerda' ? 'blocos-mover-esquerda' : 'blocos-mover-direita' ) )
			.append( atalaia.icone( outro === 'esquerda' ? 'anterior' : 'proxima' ) ), function () {
			moverParaColuna( app, b.id, outro );
		} ),
		atalaia.pressionavel( el( 'span', 'atalaia-bloco-botao' ).attr( 'title', atalaia.msg( b.recolhido ? 'blocos-expandir' : 'blocos-recolher' ) )
			.append( atalaia.icone( b.recolhido ? 'expandir' : 'recolher' ) ), function () {
			alternar( app, b.id, 'recolhido' );
		} ),
		// A Fila não fecha (sem ela não há o que patrulhar)
		d.fixo ? null : atalaia.pressionavel( el( 'span', 'atalaia-bloco-botao atalaia-bloco-fechar' ).attr( 'title', atalaia.msg( 'blocos-fechar' ) )
			.append( atalaia.icone( 'fechar' ) ), function () {
			alternar( app, b.id, 'aberto' );
		} )
	);

	// Arrastar o título muda a ordem e a coluna
	$cab.on( 'dragstart', function ( e ) {
		var dt = e.originalEvent && e.originalEvent.dataTransfer;

		if ( dt ) {
			dt.setData( 'text/plain', b.id );
			dt.effectAllowed = 'move';
		}
		$bloco.addClass( 'atalaia-bloco-arrastando' );
		app.$root.addClass( 'atalaia-arrastando-bloco' );
	} ).on( 'dragend', function () {
		$bloco.removeClass( 'atalaia-bloco-arrastando' );
		app.$root.removeClass( 'atalaia-arrastando-bloco' );
		limparAlvos( app );
	} );
	$bloco.on( 'dragover', function ( e ) {
		var r = this.getBoundingClientRect(),
			antes = e.originalEvent.clientY < r.top + r.height / 2;

		e.preventDefault();
		e.stopPropagation();
		limparAlvos( app );
		$bloco.addClass( antes ? 'atalaia-alvo-antes' : 'atalaia-alvo-depois' );
	} ).on( 'drop', function ( e ) {
		var dt = e.originalEvent && e.originalEvent.dataTransfer,
			id = dt && dt.getData( 'text/plain' ),
			antes = $bloco.hasClass( 'atalaia-alvo-antes' );

		e.preventDefault();
		e.stopPropagation();
		app.$root.removeClass( 'atalaia-arrastando-bloco' );
		if ( id && id !== b.id ) {
			mover( app, id, b.id, antes );
		}
	} );

	return $bloco.append( $cab, $corpo );
}

/** Põe o bloco id antes (ou depois) do bloco alvo, na coluna dele */
function mover( app, id, alvo, antes ) {
	var lista = arranjo(),
		b = lista.filter( function ( x ) {
			return x.id === id;
		} )[ 0 ],
		a = lista.filter( function ( x ) {
			return x.id === alvo;
		} )[ 0 ],
		i;

	if ( !b || !a ) {
		return;
	}
	lista = lista.filter( function ( x ) {
		return x.id !== id;
	} );
	b = $.extend( {}, b, { coluna: a.coluna, altura: b.coluna === a.coluna ? b.altura : null } );
	i = lista.map( function ( x ) {
		return x.id;
	} ).indexOf( alvo );
	lista.splice( antes ? i : i + 1, 0, b );
	salvarArranjo( lista );
	construir( app );
}

/** Leva o bloco para o fim da outra coluna */
function moverParaColuna( app, id, coluna ) {
	var lista = arranjo(),
		b = lista.filter( function ( x ) {
			return x.id === id;
		} )[ 0 ];

	if ( !b ) {
		return;
	}
	lista = lista.filter( function ( x ) {
		return x.id !== id;
	} ).concat( [ $.extend( {}, b, { coluna: coluna, altura: null, aberto: true } ) ] );
	salvarArranjo( lista );
	construir( app );
}

/** Liga/desliga "aberto" ou "recolhido" */
function alternar( app, id, chave ) {
	var lista = arranjo().map( function ( b ) {
		if ( b.id === id ) {
			b = $.extend( {}, b );
			b[ chave ] = !b[ chave ];
			if ( chave === 'aberto' && b.aberto ) {
				b.recolhido = false;
			}
		}
		return b;
	} );

	salvarArranjo( lista );
	construir( app );
}

/** Coluna vazia aceita blocos arrastados (soltos no fim dela) */
function prepararColuna( app, lado ) {
	app.$colunas[ lado ].off( '.atalaia-coluna' ).on( 'dragover.atalaia-coluna', function ( e ) {
		e.preventDefault();
		limparAlvos( app );
		$( this ).addClass( 'atalaia-coluna-alvo' );
	} ).on( 'dragleave.atalaia-coluna', function ( e ) {
		if ( !$.contains( this, e.relatedTarget ) ) {
			$( this ).removeClass( 'atalaia-coluna-alvo' );
		}
	} ).on( 'drop.atalaia-coluna', function ( e ) {
		var dt = e.originalEvent && e.originalEvent.dataTransfer,
			id = dt && dt.getData( 'text/plain' );

		e.preventDefault();
		app.$root.removeClass( 'atalaia-arrastando-bloco' );
		limparAlvos( app );
		if ( id ) {
			moverParaColuna( app, id, lado );
		}
	} );
}

function construir( app ) {
	var lista = arranjo(),
		vazias = {};

	// Conteúdo fixo (a Fila) sai antes de esvaziar as colunas, para não perder os eventos
	registro.forEach( function ( d ) {
		if ( d.fixo && d.$conteudo ) {
			d.$conteudo.detach();
		}
	} );
	[ 'esquerda', 'direita' ].forEach( function ( lado ) {
		var abertos = lista.filter( function ( b ) {
				return b.aberto && b.coluna === lado;
			} ),
			$col = app.$colunas[ lado ];

		$col.empty().append( alcaLargura( app, lado ) );
		abertos.forEach( function ( b, i ) {
			if ( i ) {
				$col.append( divisoria( app ) );
			}
			$col.append( moldura( app, b ) );
		} );
		if ( !abertos.length ) {
			$col.append( el( 'div', 'atalaia-coluna-vazia', atalaia.msg( 'blocos-coluna-vazia' ) ) );
		}
		vazias[ lado ] = !abertos.length;
		prepararColuna( app, lado );
	} );
	aplicarLargura( app );
	app.$root.toggleClass( 'atalaia-esquerda-vazia', vazias.esquerda ).toggleClass( 'atalaia-direita-vazia', vazias.direita );
	app.$root.toggleClass( 'atalaia-sem-blocos', vazias.esquerda && vazias.direita );
	atualizar( app );
}

/** Desenha de novo o conteúdo dos blocos abertos (edição nova ou dados novos) */
function atualizar( app ) {
	if ( !app.$blocos ) {
		return;
	}
	app.$blocos.children( '.atalaia-bloco' ).each( function () {
		var $b = $( this ),
			d = definicao( $b.attr( 'data-id' ) ),
			$corpo = $b.children( '.atalaia-bloco-corpo' );

		if ( !d || $b.hasClass( 'atalaia-bloco-recolhido' ) ) {
			return;
		}
		// Blocos fixos (a Fila) têm conteúdo próprio, que só é posto no lugar
		if ( d.fixo ) {
			if ( d.$conteudo && !$.contains( $corpo[ 0 ], d.$conteudo[ 0 ] ) ) {
				$corpo.empty().append( d.$conteudo );
			}
			return;
		}
		try {
			$corpo.empty();
			d.render( $corpo, app, app.atual );
		} catch ( e ) {
			// eslint-disable-next-line no-console
			console.error( '[Atalaia] bloco "' + d.id + '":', e );
			$corpo.empty().append( vazio( atalaia.msg( 'blocos-erro' ) ) );
		}
	} );
}

/** Menu "Blocos" do topo: abrir/fechar cada bloco, ordem e restaurar o padrão */
function menu( app, $botao ) {
	var $menu = el( 'div', 'atalaia-menu atalaia-menu-blocos' ).attr( 'role', 'menu' ),
		pos;

	function fechar() {
		$menu.remove();
		$( document ).off( '.atalaia-menu' );
	}

	el( 'div', 'atalaia-menu-titulo', atalaia.msg( 'interface-blocos' ) ).appendTo( $menu );
	arranjo().forEach( function ( b ) {
		var $c = $( '<input type="checkbox">' ).prop( { checked: !!b.aberto, disabled: !!definicao( b.id ).fixo } );

		$( '<label class="atalaia-menu-item"></label>' ).append( $c, el( 'span', '', atalaia.msg( definicao( b.id ).titulo ) ) )
			.on( 'change', function () {
				alternar( app, b.id, 'aberto' );
			} ).appendTo( $menu );
	} );
	$( '<button type="button" class="atalaia-menu-item atalaia-menu-rodape"></button>' ).text( atalaia.msg( 'blocos-restaurar' ) )
		.on( 'click', function () {
			cfg().blocosLargura = atalaia.padrao.blocosLargura;
			cfg().blocosLarguraEsquerda = atalaia.padrao.blocosLarguraEsquerda;
			salvarArranjo( atalaia.catalogo.blocos.slice() );
			construir( app );
			fechar();
		} ).appendTo( $menu );

	$menu.appendTo( app.$root );
	if ( $botao && $botao.length && $botao[ 0 ].getBoundingClientRect ) {
		pos = $botao[ 0 ].getBoundingClientRect();
		$menu.css( { top: pos.bottom + 6, left: Math.max( 8, Math.min( pos.right - 240, window.innerWidth - 250 ) ) } );
	}
	setTimeout( function () {
		$( document ).on( 'mousedown.atalaia-menu', function ( e ) {
			if ( !$.contains( $menu[ 0 ], e.target ) ) {
				fechar();
			}
		} ).on( 'keydown.atalaia-menu', function ( e ) {
			if ( e.key === 'Escape' ) {
				fechar();
			}
		} );
	}, 0 );
	return $menu;
}

/** Trava, bloqueios globais e bloqueios em outras wikis (bloco Usuário) */
function foraDaqui( p, u ) {
	var $v = el( 'span', 'atalaia-bloco-global' ),
		$l;

	if ( !p.travada && !p.bloqueiosGlobais.length && !p.outrasWikis.length ) {
		return $v.append( document.createTextNode( atalaia.msg( 'blocos-global-nada' ) + ' ' ),
			$( '<a target="_blank" rel="noopener"></a>' ).attr( 'href', mw.util.getUrl( 'Special:CentralAuth/' + u ) ).text( atalaia.msg( 'blocos-ver' ) ) );
	}
	if ( p.travada ) {
		$v.append( pilula( atalaia.msg( 'blocos-travada' ), 'menos' ) );
	}
	p.bloqueiosGlobais.forEach( function ( b ) {
		$v.append( pilula( atalaia.msg( 'blocos-bloqueio-global' ), 'menos' ).attr( 'title', ( b.reason || '' ) + ( b.expiry ? ' — ' + b.expiry : '' ) ) );
	} );
	if ( p.outrasWikis.length ) {
		$l = el( 'ul', 'atalaia-bloco-lista' );
		p.outrasWikis.slice( 0, 8 ).forEach( function ( w ) {
			$l.append( el( 'li', '' ).append(
				w.url ? $( '<a target="_blank" rel="noopener"></a>' ).attr( 'href', w.url + '/wiki/Special:Contributions/' + encodeURIComponent( u ) ).text( w.wiki ) :
					el( 'span', '', w.wiki ),
				el( 'span', 'atalaia-suave', /^infin/.test( w.expiry ) ? atalaia.msg( 'blocos-indefinido' ) : data( w.expiry ) ),
				el( 'span', 'atalaia-bloco-resumo', w.motivo ).attr( 'title', w.motivo )
			) );
		} );
		$v.append( el( 'div', 'atalaia-suave', atalaia.msg( 'blocos-bloqueado-em', p.outrasWikis.length ) ), $l );
	}
	$v.append( document.createTextNode( ' ' ), $( '<a target="_blank" rel="noopener"></a>' )
		.attr( 'href', mw.util.getUrl( 'Special:CentralAuth/' + u ) ).text( atalaia.msg( 'blocos-ver' ) ) );
	return $v;
}

/* ================================================================== *
 * Blocos de fábrica
 * ================================================================== */

registrar( {
	id: 'fila',
	titulo: 'blocos-fila',
	fixo: true,
	render: function () {}
} );

registrar( {
	id: 'usuario',
	titulo: 'blocos-usuario',
	render: function ( $c, app, item ) {
		var u, p, info, avisos, $links;

		if ( !item ) {
			$c.append( vazio( atalaia.msg( 'blocos-sem-edicao' ) ) );
			return;
		}
		u = item.usuario;
		p = atalaia.perfis[ u ];
		info = ( p && p.info ) || item.info;

		$links = el( 'div', 'atalaia-bloco-ligacoes' ).append(
			link( atalaia.msg( 'interface-discussao' ), atalaia.discussao( u ) ),
			link( atalaia.msg( 'blocos-contribuicoes' ), 'Special:Contributions/' + u ),
			link( atalaia.msg( 'blocos-registros' ), 'Special:Log', { user: u } ),
			link( atalaia.msg( 'blocos-registro-bloqueios' ), 'Special:Log/block', { page: ( mw.config.get( 'wgFormattedNamespaces' ) || {} )[ 2 ] + ':' + u } )
		);
		$c.append(
			el( 'div', 'atalaia-bloco-titulo-usuario' ).append(
				atalaia.icone( item.anonimo ? 'ip' : item.temporario ? 'temporario' : 'usuario' ),
				link( u, 'Special:Contributions/' + u, null, 'atalaia-bloco-nome' ),
				item.anonimo ? pilula( atalaia.msg( 'interface-ip' ) ) : item.temporario ? pilula( atalaia.msg( 'interface-temporario' ) ) : null
			),
			$links
		);

		if ( info && !item.anonimo ) {
			$c.append( campo( atalaia.msg( 'blocos-conta' ), info.registration ?
				document.createTextNode( atalaia.msg( 'blocos-conta-idade', data( info.registration ),
					Math.max( 0, Math.floor( ( Date.now() - Date.parse( info.registration ) ) / DIA ) ) ) ) : document.createTextNode( '—' ) ) );
			$c.append( campo( atalaia.msg( 'blocos-edicoes' ), document.createTextNode( ( info.editcount || 0 ).toLocaleString() ) ) );
			$c.append( campo( atalaia.msg( 'blocos-grupos' ), ( function () {
				var grupos = ( info.groups || [] ).filter( function ( g ) {
					return g !== '*' && g !== 'user';
				} );

				return grupos.length ? el( 'span', '' ).append( grupos.map( function ( g ) {
					return pilula( g );
				} ) ) : document.createTextNode( atalaia.msg( 'blocos-nenhum-grupo' ) );
			}() ) ) );
		}
		if ( !p ) {
			$c.append( el( 'p', 'atalaia-carregando', atalaia.msg( 'core-carregando' ) ) );
			return;
		}

		/* Bloqueio */
		$c.append( campo( atalaia.msg( 'blocos-bloqueio' ), p.bloqueado ?
			el( 'span', 'atalaia-erro' ).text( atalaia.msg( 'blocos-bloqueado-ate',
				/^infin/.test( p.bloqueioAtual.expiry ) ? atalaia.msg( 'blocos-indefinido' ) : data( p.bloqueioAtual.expiry ),
				p.bloqueioAtual.by || '?' ) ) :
			document.createTextNode( atalaia.msg( 'blocos-nao-bloqueado' ) ) ) );
		$c.append( campo( atalaia.msg( 'blocos-bloqueios-anteriores' ), p.bloqueios ?
			el( 'span', '' ).append( pilula( String( p.bloqueios ), 'menos' ), document.createTextNode( ' ' + atalaia.msg( 'blocos-ultimo-bloqueio',
				data( p.ultimoBloqueio.timestamp ), ( p.ultimoBloqueio.params && p.ultimoBloqueio.params.duration ) || '' ) ) ) :
			document.createTextNode( atalaia.msg( 'blocos-nenhum-bloqueio' ) ) ) );

		/* Fora desta wiki: trava, bloqueio global e bloqueios em outras wikis */
		$c.append( campo( atalaia.msg( 'blocos-outras-wikis' ), foraDaqui( p, u ) ) );

		/* Revertidas */
		$c.append( campo( atalaia.msg( 'blocos-revertidas' ), p.contadas ?
			el( 'span', 'atalaia-bloco-barra-pct' ).append(
				el( 'span', 'atalaia-bloco-barra' ).append( el( 'span', '' ).css( 'width', Math.round( p.revertidas * 100 ) + '%' )
					.toggleClass( 'atalaia-bloco-barra-alta', p.revertidas >= 0.3 ) ),
				document.createTextNode( atalaia.msg( 'blocos-revertidas-texto', p.numRevertidas, p.contadas, Math.round( p.revertidas * 100 ) ) )
			) : document.createTextNode( atalaia.msg( 'blocos-sem-contribuicoes' ) ) ) );

		/* Filtro de abusos */
		$c.append( campo( atalaia.msg( 'blocos-filtros' ), p.filtros ?
			el( 'span', '' ).append( pilula( String( p.filtros ), 'aviso' ), document.createTextNode( ' ' ),
				link( atalaia.msg( 'blocos-ver' ), 'Special:AbuseLog', { wpSearchUser: u } ) ) :
			document.createTextNode( atalaia.msg( 'blocos-nenhum-filtro' ) ) ) );

		/* Avisos recentes */
		$c.append( el( 'div', 'atalaia-bloco-sub', atalaia.msg( 'blocos-avisos-recentes', cfg().avisos.janela ) ) );
		avisos = el( 'ul', 'atalaia-bloco-lista' ).appendTo( $c );
		atalaia.operacoes.discussao( u ).then( function ( d ) {
			var lista = atalaia.perfil.avisos( d.revisoes, Date.now(), cfg().avisos.janela );

			avisos.empty();
			if ( !lista.length ) {
				avisos.append( el( 'li', 'atalaia-suave', atalaia.msg( 'blocos-nenhum-aviso' ) ) );
			}
			lista.slice( 0, 8 ).forEach( function ( a ) {
				avisos.append( el( 'li', '' ).append(
					el( 'span', 'atalaia-bloco-quando', quando( a.horario ) ),
					el( 'span', '', a.aviso.label ),
					a.nivel ? pilula( atalaia.msg( 'acoes-nivel', a.nivel ), a.nivel >= 3 ? 'menos' : a.nivel === 2 ? 'aviso' : '' ) : null,
					el( 'span', 'atalaia-suave', a.por )
				) );
			} );
		} );
	}
} );

registrar( {
	id: 'pontuacao',
	titulo: 'blocos-pontuacao',
	render: function ( $c, app, item ) {
		var $l;

		if ( !item ) {
			$c.append( vazio( atalaia.msg( 'blocos-sem-edicao' ) ) );
			return;
		}
		$l = el( 'ul', 'atalaia-bloco-lista atalaia-bloco-pontos' ).appendTo( $c );
		( item.detalhes || [] ).forEach( function ( d ) {
			$l.append( el( 'li', '' ).append(
				el( 'span', '', d.texto ),
				el( 'b', d.pontos < 0 ? 'atalaia-mais' : d.pontos >= 15 ? 'atalaia-menos' : '', ( d.pontos > 0 ? '+' : '' ) + d.pontos )
			) );
		} );
		if ( !( item.detalhes || [] ).length ) {
			$l.append( el( 'li', 'atalaia-suave', atalaia.msg( 'interface-sem-motivos' ) ) );
		}
		$l.append( el( 'li', 'atalaia-bloco-total' ).append( el( 'span', '', atalaia.msg( 'blocos-total' ) ), el( 'b', '', String( item.pontos || 0 ) ) ) );
	}
} );

registrar( {
	id: 'pagina',
	titulo: 'blocos-pagina',
	render: function ( $c, app, item ) {
		var h, p, revs, prot, $l, cp, nRev, $rev;

		if ( !item ) {
			$c.append( vazio( atalaia.msg( 'blocos-sem-edicao' ) ) );
			return;
		}
		h = item.historicoPagina;
		if ( !h ) {
			$c.append( el( 'p', 'atalaia-carregando', atalaia.msg( 'core-carregando' ) ) );
			return;
		}
		p = h.pagina || {};
		revs = h.revs || [];
		prot = ( p.protection || [] ).map( function ( x ) {
			return x.type + ': ' + x.level;
		} );
		// Reversões recentes; no limite e sem proteção, o atalho para pedir (ou proteger)
		cp = atalaia.config.protecao || {};
		nRev = atalaia.protecao ? atalaia.protecao.reversoesRecentes( revs, Date.now(), cp.horas || 24 ) : 0;
		$rev = $( '<span></span>' ).append( el( 'b', nRev && cp.reversoes && nRev >= cp.reversoes ? 'atalaia-menos' : '', String( nRev ) ),
			document.createTextNode( ' ' + atalaia.msg( 'blocos-reversoes-em', cp.horas || 24 ) ) );
		if ( cp.reversoes && nRev >= cp.reversoes && !atalaia.protecao.protegida( p ) ) {
			$rev = $( '<span></span>' ).append( $rev, document.createTextNode( ' · ' ),
				( mw.config.get( 'wgUserGroups' ) || [] ).indexOf( 'sysop' ) !== -1 ?
					link( atalaia.msg( 'protecao-proteger' ), item.pagina, { action: 'protect' } ) :
					link( atalaia.msg( 'protecao-pedir' ), cp.pedidos ) );
		}
		$c.append(
			el( 'div', 'atalaia-bloco-titulo-usuario' ).append( atalaia.icone( 'pagina' ), link( item.pagina, item.pagina, null, 'atalaia-bloco-nome' ) ),
			campo( atalaia.msg( 'blocos-protecao' ), document.createTextNode( prot.length ? prot.join( ', ' ) : atalaia.msg( 'blocos-sem-protecao' ) ) ),
			campo( atalaia.msg( 'blocos-reversoes-recentes' ), $rev ),
			typeof p.watchers === 'number' ? campo( atalaia.msg( 'blocos-vigilantes' ), document.createTextNode( String( p.watchers ) ) ) : null,
			revs.length && revs.length < 50 ? campo( atalaia.msg( 'blocos-criada' ), document.createTextNode(
				atalaia.msg( 'blocos-criada-por', data( revs[ revs.length - 1 ].timestamp ), revs[ revs.length - 1 ].user || '?' ) ) ) : null,
			el( 'div', 'atalaia-bloco-sub', atalaia.msg( 'blocos-ultimas-edicoes' ) )
		);
		$l = el( 'ul', 'atalaia-bloco-lista atalaia-bloco-historico' ).appendTo( $c );
		revs.slice( 0, 12 ).forEach( function ( r, i ) {
			var antes = revs[ i + 1 ],
				d = antes && typeof r.size === 'number' && typeof antes.size === 'number' ? r.size - antes.size : null,
				doItem = ( item.revids || [] ).indexOf( r.revid ) !== -1,
				reverteu = ( r.tags || [] ).some( function ( t ) {
					return t === 'mw-rollback' || t === 'mw-undo' || t === 'mw-manual-revert';
				} );

			$l.append( el( 'li', doItem ? 'atalaia-bloco-destaque' : '' ).append(
				el( 'span', 'atalaia-bloco-quando', quando( r.timestamp ) ),
				el( 'span', 'atalaia-bloco-quem', r.user || '?' ),
				d === null ? null : el( 'span', d < 0 ? 'atalaia-menos' : 'atalaia-mais', delta( d ) ),
				reverteu ? pilula( atalaia.msg( 'blocos-reversao' ), 'acento' ) : null,
				el( 'span', 'atalaia-bloco-resumo', r.comment || '' ).attr( 'title', r.comment || '' )
			) );
		} );
	}
} );

registrar( {
	id: 'contribuicoes',
	titulo: 'blocos-contribuicoes-titulo',
	render: function ( $c, app, item ) {
		var p, $l;

		if ( !item ) {
			$c.append( vazio( atalaia.msg( 'blocos-sem-edicao' ) ) );
			return;
		}
		p = atalaia.perfis[ item.usuario ];
		if ( !p ) {
			$c.append( el( 'p', 'atalaia-carregando', atalaia.msg( 'core-carregando' ) ) );
			return;
		}
		if ( !p.contribuicoes.length ) {
			$c.append( vazio( atalaia.msg( 'blocos-sem-contribuicoes' ) ) );
			return;
		}
		$l = el( 'ul', 'atalaia-bloco-lista atalaia-bloco-historico' ).appendTo( $c );
		p.contribuicoes.slice( 0, 20 ).forEach( function ( r ) {
			var revertida = ( r.tags || [] ).indexOf( 'mw-reverted' ) !== -1;

			$l.append( el( 'li', revertida ? 'atalaia-bloco-revertida' : '' ).append(
				el( 'span', 'atalaia-bloco-quando', quando( r.timestamp ) ),
				link( r.title, 'Special:Diff/' + r.revid, null, 'atalaia-bloco-quem' ),
				typeof r.sizediff === 'number' ? el( 'span', r.sizediff < 0 ? 'atalaia-menos' : 'atalaia-mais', delta( r.sizediff ) ) : null,
				revertida ? pilula( atalaia.msg( 'blocos-revertida' ), 'menos' ) : null
			) );
		} );
	}
} );

/* Ícone e texto de cada registro da sessão */
var TIPOS = {
	reversao: [ 'reverter', 'blocos-sessao-reversao' ],
	aviso: [ 'avisar', 'blocos-sessao-aviso' ],
	pedido: [ 'notificar', 'blocos-sessao-pedido' ],
	bloqueio: [ 'bloquear', 'blocos-sessao-bloqueio' ],
	patrulha: [ 'patrulhar', 'blocos-sessao-patrulha' ],
	agradecimento: [ 'agradecer', 'blocos-sessao-agradecimento' ],
	'boas-vindas': [ 'boas-vindas', 'blocos-sessao-boas-vindas' ],
	er: [ 'eliminacao', 'blocos-sessao-er' ],
	desfeito: [ 'reverter', 'blocos-sessao-desfeito' ]
};

registrar( {
	id: 'sessao',
	titulo: 'blocos-sessao',
	render: function ( $c, app ) {
		var $l;

		if ( !sessao.length ) {
			$c.append( vazio( atalaia.msg( 'blocos-sessao-vazia' ) ) );
			return;
		}
		$l = el( 'ul', 'atalaia-bloco-lista atalaia-bloco-sessao' ).appendTo( $c );
		sessao.forEach( function ( r ) {
			var t = TIPOS[ r.tipo ] || [ 'ronda', 'blocos-sessao-outro' ],
				$li = el( 'li', r.desfeito ? 'atalaia-bloco-desfeito' : '' ).append(
					el( 'span', 'atalaia-bloco-quando', hora( r.horario ) ),
					atalaia.icone( t[ 0 ] ),
					el( 'span', 'atalaia-bloco-resumo', atalaia.msg( t[ 1 ], r.usuario || '', r.titulo || '', r.detalhe || '' ) )
						.attr( 'title', r.titulo || '' )
				);

			// Desfazer: edições gravadas pelo Atalaia (reversões, avisos, pedidos, boas-vindas)
			if ( r.revid && !r.desfeito && r.tipo !== 'desfeito' ) {
				atalaia.pressionavel( el( 'span', 'atalaia-bloco-acao', atalaia.msg( 'blocos-desfazer' ) ), function () {
					atalaia.operacoes.desfazer( r ).then( function () {
						r.desfeito = true;
						atualizar( app );
					}, function ( c, d ) {
						atalaia.avisar( atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ), 'error' );
					} );
				} ).appendTo( $li );
			} else if ( r.tipo === 'bloqueio' && r.usuario ) {
				link( atalaia.msg( 'blocos-desbloquear' ), 'Special:Unblock/' + r.usuario, null, 'atalaia-bloco-acao' ).appendTo( $li );
			}
			$l.append( $li );
		} );
	}
} );

// Tudo o que o Atalaia grava entra na sessão (mais novo primeiro, até 200)
mw.hook( 'atalaia.feito' ).add( function ( r ) {
	sessao.unshift( r );
	if ( sessao.length > 200 ) {
		sessao.length = 200;
	}
	if ( atalaia.app ) {
		atualizar( atalaia.app );
	}
} );

atalaia.blocos = {
	registrar: registrar,
	arranjo: arranjo,
	/**
	 * Monta as duas colunas de blocos.
	 * @param {jQuery} $esquerda
	 * @param {jQuery} $direita
	 * @param {Object} app
	 * @param {jQuery} $fila Conteúdo da Fila (abas, cabeçalho e lista), que vira um bloco
	 */
	montar: function ( $esquerda, $direita, app, $fila ) {
		app.$colunas = { esquerda: $esquerda, direita: $direita };
		app.$blocos = $esquerda.add( $direita );
		definicao( 'fila' ).$conteudo = $fila;
		construir( app );
	},
	moverParaColuna: moverParaColuna,
	atualizar: atualizar,
	menu: menu,
	mover: mover,
	alternar: alternar,
	sessao: sessao
};

}( window.atalaia ) );
