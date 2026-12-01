/**
 * Atalaia — tela
 *
 * Dois modos:
 * - 'tela': a tela cheia, em Especial:Página em branco/Atalaia (no computador, também
 *   dentro do aplicativo de desktop): fila à esquerda; à direita, a ficha da
 *   edição, a barra de ações e o diff;
 * - 'faixa': a mesma tela, compacta, dentro de um painel (a faixa do botão Atalaia
 *   na barra do Ronda, em qualquer página).
 *
 * Barra de ações: ícones do Atalaia (e, com o Ronda instalado, os módulos dele como
 * ícones), personalizável (quais aparecem, a ordem, rótulos e teclas de atalho), ou a
 * própria barra do Ronda (modo 'ronda'). Navegação como no Huggle: a fila é
 * consumida da mais suspeita para a menos; "anterior" volta pelo histórico do que
 * já foi visto.
 *
 * O controlador (atalaia.app) é o que as ações recebem: status(), depois(),
 * proxima(), anterior(), ignorar(), pausar().
 */
( function ( atalaia ) {
'use strict';

var HISTORICO = 50;

function cfg() {
	return atalaia.config;
}

function el( tag, cls, texto ) {
	var $e = $( '<' + tag + '></' + tag + '>' );

	if ( cls ) {
		$e.addClass( cls );
	}
	if ( texto !== undefined ) {
		$e.text( texto );
	}
	return $e;
}

function link( texto, titulo, params, cls ) {
	return $( '<a target="_blank" rel="noopener"></a>' ).attr( 'href', mw.util.getUrl( titulo, params ) ).text( texto ).addClass( cls || '' );
}

function hora( ts ) {
	var d = new Date( ts );

	return isNaN( d ) ? '' : ( '0' + d.getHours() ).slice( -2 ) + ':' + ( '0' + d.getMinutes() ).slice( -2 );
}

function delta( n ) {
	return ( n > 0 ? '+' : n < 0 ? '−' : '±' ) + Math.abs( n ).toLocaleString();
}

function faixaPontos( p ) {
	return p >= 60 ? 'alto' : p >= 30 ? 'medio' : 'baixo';
}

/** Tecla legível ("Q", "→", "Espaço") */
function nomeTecla( k ) {
	var nomes = { ' ': atalaia.msg( 'interface-tecla-espaco' ), arrowleft: '←', arrowright: '→', arrowup: '↑', arrowdown: '↓', escape: 'Esc', enter: 'Enter' };

	return k ? ( nomes[ k ] || k.toUpperCase() ) : '';
}

/* ================================================================== *
 * Ações da barra: as do Atalaia, mais as do Ronda (se instalado)
 * ================================================================== */

/**
 * O Ronda entra na tela? Só na tela cheia: na faixa, a barra do Ronda da própria
 * página está logo acima (e montá-la de novo, para outro contexto, tiraria a faixa
 * do lugar).
 */
function comRonda( modo ) {
	return modo !== 'faixa' && !!atalaia.ronda && atalaia.ronda.ativo();
}

/** Todas as ações que podem ir para a barra */
function todasAcoes( modo ) {
	var lista = atalaia.acoes.filter( function ( a ) {
		return !a.somenteAtalho;
	} );

	if ( comRonda( modo ) ) {
		lista = lista.concat( atalaia.ronda.acoes() );
	}
	return lista;
}

/**
 * Itens da barra na ordem escolhida: [ { acao, ativo } ]. Ações novas (ou do Ronda,
 * que pode ter sido instalado depois) entram no fim; as do Ronda, desligadas.
 */
function itensBarra( modo ) {
	var todas = todasAcoes( modo ),
		porId = {},
		salvos = cfg().barra.itens,
		res = [];

	todas.forEach( function ( a ) {
		porId[ a.id ] = a;
	} );
	( salvos || atalaia.catalogo.barra.map( function ( id ) {
		return { id: id, ativo: true };
	} ) ).forEach( function ( s ) {
		if ( porId[ s.id ] ) {
			res.push( { acao: porId[ s.id ], ativo: s.ativo !== false } );
			delete porId[ s.id ];
		}
	} );
	todas.forEach( function ( a ) {
		if ( porId[ a.id ] ) {
			res.push( { acao: a, ativo: a.origem !== 'ronda' && !salvos } );
		}
	} );
	return res;
}

/** { tecla: id } a partir dos padrões e das escolhas do usuário */
function mapaAtalhos() {
	var porAcao = $.extend( {}, atalaia.catalogo.atalhos, cfg().atalhos ),
		mapa = {};

	Object.keys( porAcao ).forEach( function ( id ) {
		var k = String( porAcao[ id ] || '' ).toLowerCase();

		if ( k ) {
			mapa[ k ] = id;
		}
	} );
	return mapa;
}

function teclaDe( id ) {
	var t = $.extend( {}, atalaia.catalogo.atalhos, cfg().atalhos )[ id ];

	return t ? String( t ).toLowerCase() : '';
}

/* ================================================================== *
 * Controlador
 * ================================================================== */

function App( modo, $alvo ) {
	var self = this;

	this.modo = modo;
	this.$alvo = $alvo || null;
	this.atual = null;
	this.hist = [];
	this.pos = -1;
	this.diffs = {};
	this.fila = new atalaia.fila.Fila( {
		ordem: cfg().fila.ordem,
		maximo: cfg().fila.maximo,
		minimo: cfg().fila.minimo
	} );
	this.consulta = new atalaia.fila.Consulta( function ( itens ) {
		self.chegaram( itens );
	}, {
		erro: function ( msg ) {
			self.estado( atalaia.msg( 'interface-erro-consulta', msg ), true );
		},
		ok: function () {
			if ( self.ultimoErro ) {
				self.estado();
			}
		}
	} );
}

App.prototype.iniciar = function () {
	var self = this;

	this.construir();
	this.renderBarra();
	this.renderLista();
	this.estado();
	this.ligarTeclado();
	this.consulta.iniciar();
	// "Atualizado há N s" no rodapé
	this.relogio = setInterval( function () {
		self.rodape();
	}, 1000 );
	mw.hook( 'atalaia.app' ).fire( this );
};

App.prototype.destruir = function () {
	this.consulta.parar();
	clearInterval( this.relogio );
	$( document ).off( '.atalaia' );
	if ( this.$root ) {
		this.$root.remove();
	}
	if ( this.modo === 'tela' ) {
		document.documentElement.classList.remove( 'atalaia-tela-cheia' );
	}
};

/* ---------------- Tema (claro/escuro) ---------------- */

/**
 * Tema da tela e dos diálogos: o escolhido no botão ◐ (guardado no navegador) ou,
 * em "automático", o da wiki (modo escuro do skin ou do sistema).
 */
atalaia.TEMAS = [ 'auto', 'claro', 'escuro' ];

atalaia.temaEscolhido = function () {
	var t = null;

	try {
		t = window.localStorage.getItem( 'atalaia-tema' );
	} catch ( e ) {}
	return atalaia.TEMAS.indexOf( t ) === -1 ? 'auto' : t;
};

atalaia.aplicarTema = function ( escolhido ) {
	var html = document.documentElement,
		escuro;

	if ( escolhido === 'auto' || !escolhido ) {
		escuro = html.classList.contains( 'skin-theme-clientpref-night' ) ||
			( html.classList.contains( 'skin-theme-clientpref-os' ) && !!window.matchMedia &&
				window.matchMedia( '(prefers-color-scheme: dark)' ).matches );
	} else {
		escuro = escolhido === 'escuro';
	}
	html.setAttribute( 'data-atalaia-tema', escuro ? 'escuro' : 'claro' );
	return escuro ? 'escuro' : 'claro';
};

/* ---------------- Estrutura ---------------- */

App.prototype.construir = function () {
	var self = this,
		eu = mw.config.get( 'wgUserName' ),
		$topo, $direita, $filaCab, $diffCab;

	atalaia.aplicarTema( atalaia.temaEscolhido() );
	this.contas = { analisadas: 0, revertidas: 0, avisos: 0 };
	this.$root = el( 'div', 'atalaia atalaia-modo-' + this.modo ).attr( 'id', this.modo === 'tela' ? 'atalaia' : null );

	/* Topo: marca, estado ao vivo, conta, botões */
	$topo = el( 'header', 'atalaia-topo' ).appendTo( this.$root );
	el( 'span', 'atalaia-marca' ).append(
		el( 'span', 'atalaia-logo' ).append( atalaia.icone( 'marca' ) ),
		el( 'span', 'atalaia-marca-nome', atalaia.msg( 'core-nome' ) )
	).attr( 'title', atalaia.msg( 'core-nome-versao', atalaia.version ) ).appendTo( $topo );
	this.$estado = el( 'span', 'atalaia-vivo' ).attr( 'aria-live', 'polite' ).appendTo( $topo );
	this.$pausa = this.botaoTopo( 'pausar', atalaia.msg( 'acao-pausar' ), function () {
		self.pausar();
	} ).appendTo( $topo );
	if ( cfg().dryRun ) {
		el( 'span', 'atalaia-pilula atalaia-pilula-aviso', atalaia.msg( 'core-simulacao' ) )
			.attr( 'title', atalaia.msg( 'core-simulacao-dica' ) ).appendTo( $topo );
	}

	$direita = el( 'span', 'atalaia-topo-direita' ).appendTo( $topo );
	if ( mw.user.isAnon() ) {
		// Sem login, dá para olhar a fila, mas não para agir
		$( '<a class="atalaia-botao-texto atalaia-primario"></a>' )
			.attr( { href: mw.util.getUrl( 'Special:UserLogin', { returnto: atalaia.paginaApp() } ), title: atalaia.msg( 'interface-sem-login' ) } )
			.text( atalaia.msg( 'interface-entrar' ) ).appendTo( $direita );
	} else if ( this.modo === 'tela' ) {
		el( 'span', 'atalaia-conta' ).append( el( 'b', '', eu ) ).appendTo( $direita );
	}
	this.botaoTopo( 'personalizar', atalaia.msg( 'interface-personalizar' ), function () {
		self.personalizar();
	} ).appendTo( $direita );
	this.botaoTopo( 'preferencias', atalaia.msg( 'interface-preferencias' ), function () {
		self.preferencias();
	} ).appendTo( $direita );
	this.$tema = this.botaoTopo( 'tema', '', function () {
		var t = atalaia.TEMAS[ ( atalaia.TEMAS.indexOf( atalaia.temaEscolhido() ) + 1 ) % atalaia.TEMAS.length ];

		try {
			window.localStorage.setItem( 'atalaia-tema', t );
		} catch ( e ) {}
		atalaia.aplicarTema( t );
		self.dicaTema();
	} ).appendTo( $direita );
	this.dicaTema();
	if ( this.modo === 'faixa' ) {
		$( '<a class="atalaia-botao-topo"></a>' ).attr( { href: mw.util.getUrl( atalaia.paginaApp() ), title: atalaia.msg( 'interface-abrir-tela-cheia' ) } )
			.append( atalaia.icone( 'tela' ) ).appendTo( $direita );
	} else {
		$( '<a class="atalaia-botao-texto"></a>' ).attr( { href: mw.util.getUrl( mw.config.get( 'wgMainPageTitle' ) || '' ), title: atalaia.msg( 'interface-voltar-dica' ) } )
			.append( atalaia.icone( 'voltar' ), el( 'span', '', atalaia.msg( 'interface-voltar' ) ) ).appendTo( $direita );
	}

	/* Fila */
	this.$lista = el( 'ol', 'atalaia-lista' ).attr( { role: 'listbox', 'aria-label': atalaia.msg( 'interface-fila' ) } );
	this.$contagem = el( 'span', 'atalaia-contagem' );
	$filaCab = el( 'div', 'atalaia-cartao-cab' ).append(
		el( 'span', 'atalaia-rotulo', atalaia.msg( 'interface-fila-titulo' ) ),
		this.$contagem,
		$( '<select class="atalaia-ordem"></select>' ).attr( { title: atalaia.msg( 'interface-ordem' ), 'aria-label': atalaia.msg( 'interface-ordem' ) } )
			.append( $( '<option value="pontuacao"></option>' ).text( atalaia.msg( 'interface-ordem-pontuacao' ) ),
				$( '<option value="tempo"></option>' ).text( atalaia.msg( 'interface-ordem-tempo' ) ) )
			.val( cfg().fila.ordem )
			.on( 'change', function () {
				self.fila.opts.ordem = this.value;
				self.fila.ordenar();
				self.renderLista();
				atalaia.salvarPreferencias( { 'fila.ordem': this.value } );
			} )
	);

	/* Painel da edição */
	this.$painel = el( 'section', 'atalaia-cartao atalaia-painel' );
	this.$vazio = el( 'div', 'atalaia-vazio' ).append(
		el( 'span', 'atalaia-vazio-icone' ).append( atalaia.icone( 'marca' ) ),
		el( 'p', '', atalaia.msg( 'interface-aguardando' ) )
	).appendTo( this.$painel );
	this.$cab = el( 'div', 'atalaia-cabecalho' ).appendTo( this.$painel );
	this.$barra = el( 'div', 'atalaia-barra' ).attr( { role: 'toolbar', 'aria-label': atalaia.msg( 'interface-barra' ) } );
	this.$ronda = el( 'div', 'atalaia-ronda' );
	this.$acoes = el( 'div', 'atalaia-acoes' ).append( this.$barra, this.$ronda ).appendTo( this.$painel );
	this.$status = el( 'div', 'atalaia-status' ).attr( 'aria-live', 'polite' ).appendTo( this.$painel );
	this.$estilo = el( 'span', 'atalaia-segmentos' ).attr( { role: 'group', 'aria-label': atalaia.msg( 'interface-estilo-diff' ) } );
	[ [ 'lado', 'interface-diff-lado' ], [ 'unificado', 'interface-diff-unificado' ] ].forEach( function ( o ) {
		$( '<button type="button"></button>' ).attr( 'data-estilo', o[ 0 ] ).text( atalaia.msg( o[ 1 ] ) ).on( 'click', function () {
			if ( cfg().diff.estilo !== o[ 0 ] ) {
				atalaia.salvarPreferencias( { 'diff.estilo': o[ 0 ] } );
				self.marcarEstilo();
				if ( self.atual ) {
					self.carregarDiff( self.atual );
				}
			}
		} ).appendTo( self.$estilo );
	} );
	this.marcarEstilo();
	$diffCab = el( 'div', 'atalaia-diff-cab' ).append( el( 'span', 'atalaia-rotulo', atalaia.msg( 'interface-alteracoes' ) ), this.$estilo ).appendTo( this.$painel );
	this.$diff = el( 'div', 'atalaia-diff' ).appendTo( this.$painel );
	this.$diffCab = $diffCab;

	el( 'div', 'atalaia-corpo' ).append(
		el( 'section', 'atalaia-cartao atalaia-fila' ).append( $filaCab, this.$lista ),
		this.$painel
	).appendTo( this.$root );

	/* Rodapé */
	this.$rodape = el( 'footer', 'atalaia-rodape' ).appendTo( this.$root );

	this.$cab.hide();
	this.$diffCab.hide();

	if ( this.modo === 'tela' ) {
		// Aplicativo de tela inteira: cobre a página da wiki (o título e o menu continuam lá embaixo)
		document.documentElement.classList.add( 'atalaia-tela-cheia' );
		document.title = atalaia.msg( 'core-nome' ) + ' — ' + ( mw.config.get( 'wgSiteName' ) || '' );
		$( '#firstHeading, .mw-first-heading' ).first().text( atalaia.msg( 'interface-titulo' ) );
		$( document.body ).append( this.$root );
	} else {
		this.$alvo.empty().append( this.$root );
	}
};

App.prototype.botaoTopo = function ( icone, rotulo, fn ) {
	return atalaia.pressionavel( $( '<span class="atalaia-botao-topo"></span>' ).attr( { title: rotulo, 'aria-label': rotulo } )
		.append( atalaia.icone( icone ) ), fn );
};

App.prototype.dicaTema = function () {
	var t = atalaia.temaEscolhido(),
		texto = atalaia.msg( 'interface-tema', atalaia.msg( 'interface-tema-' + t ) );

	this.$tema.attr( { title: texto, 'aria-label': texto } );
};

App.prototype.marcarEstilo = function () {
	var estilo = cfg().diff.estilo === 'unificado' ? 'unificado' : 'lado';

	this.$estilo.children().each( function () {
		$( this ).toggleClass( 'atalaia-ativo', this.getAttribute( 'data-estilo' ) === estilo )
			.attr( 'aria-pressed', String( this.getAttribute( 'data-estilo' ) === estilo ) );
	} );
};

App.prototype.estado = function ( texto, erro ) {
	var pausado = this.consulta.pausada;

	this.$estado.toggleClass( 'atalaia-vivo-erro', !!erro ).toggleClass( 'atalaia-vivo-pausado', pausado )
		.attr( 'title', texto || '' )
		.text( erro ? atalaia.msg( 'interface-falha' ) : pausado ? atalaia.msg( 'interface-pausado' ) : atalaia.msg( 'interface-ao-vivo' ) );
	if ( erro && texto ) {
		this.ultimoErro = texto;
	} else if ( !erro ) {
		this.ultimoErro = null;
	}
	this.$pausa.attr( { title: atalaia.msg( pausado ? 'acao-continuar' : 'acao-pausar' ) } )
		.empty().append( atalaia.icone( pausado ? 'continuar' : 'pausar' ) );
	this.$contagem.text( String( this.fila.tamanho() ) );
	this.rodape();
};

/** Rodapé: totais da sessão e a hora da última consulta */
App.prototype.rodape = function () {
	var c = this.contas,
		ultima = this.consulta.ultima,
		seg = ultima ? Math.max( 0, Math.round( ( Date.now() - ultima ) / 1000 ) ) : null;

	if ( !this.$rodape ) {
		return;
	}
	this.$rodape.empty().append(
		el( 'span', '' ).append( el( 'b', '', String( this.fila.tamanho() ) ), document.createTextNode( ' ' + atalaia.msg( 'interface-na-fila' ) ) ),
		el( 'span', '' ).append( el( 'b', '', String( c.analisadas ) ), document.createTextNode( ' ' + atalaia.msg( 'interface-analisadas' ) ) ),
		el( 'span', 'atalaia-rodape-revertidas' ).append( el( 'b', '', String( c.revertidas ) ), document.createTextNode( ' ' + atalaia.msg( 'interface-revertidas' ) ) ),
		el( 'span', 'atalaia-rodape-avisos' ).append( el( 'b', '', String( c.avisos ) ), document.createTextNode( ' ' + atalaia.msg( 'interface-avisos' ) ) ),
		el( 'span', 'atalaia-rodape-direita', this.ultimoErro ? this.ultimoErro :
			seg === null ? atalaia.msg( 'interface-consultando' ) : atalaia.msg( 'interface-atualizado', seg ) )
			.toggleClass( 'atalaia-erro', !!this.ultimoErro )
	);
};

/* ---------------- Chegada de edições ---------------- */

App.prototype.chegaram = function ( itens ) {
	var self = this,
		c = cfg(),
		eu = mw.config.get( 'wgUserName' ),
		aceitos = [],
		alerta = null,
		res;

	itens.forEach( function ( it ) {
		var nivel = ( atalaia.niveis[ it.usuario ] || {} ).nivel || 0,
			p;

		// Outra pessoa editou a página aberta: a edição em análise deixou de ser a atual
		if ( self.atual && it.pagina === self.atual.pagina && it.revid > self.atual.revid && it.usuario !== self.atual.usuario ) {
			self.atual.desatualizado = it.usuario;
			self.status( self.atual, 'aviso', atalaia.msg( 'interface-desatualizado', it.usuario ) );
		}
		if ( !atalaia.fila.passa( it, it.info, c.fila, { eu: eu, listaBranca: c.listaBranca } ) ) {
			return;
		}
		p = atalaia.fila.pontuar( it, it.info, c.pontuacao, nivel, c.fila.novato );
		it.pontos = p.pontos;
		it.motivos = p.motivos;
		aceitos.push( it );
		if ( c.fila.alerta > 0 && it.pontos >= c.fila.alerta && ( !alerta || it.pontos > alerta.pontos ) ) {
			alerta = it;
		}
	} );
	res = this.fila.adicionar( aceitos );
	this.renderLista();
	this.estado();
	if ( alerta && document.hidden ) {
		atalaia.notificarSistema( atalaia.msg( 'interface-alerta-titulo', alerta.pontos ),
			atalaia.msg( 'interface-alerta-texto', alerta.pagina, alerta.usuario ) );
	}
	if ( !this.atual && res.novos && !this.consulta.pausada ) {
		this.proxima();
	}
};

/* ---------------- Lista ---------------- */

/** Uma entrada da fila: duas linhas (página; usuário · bytes · hora) e a faixa de risco à esquerda */
App.prototype.entrada = function ( it, atual ) {
	var self = this,
		$li = el( 'li', 'atalaia-entrada atalaia-risco-' + faixaPontos( it.pontos || 0 ) + ( atual ? ' atalaia-entrada-atual' : '' ) )
			.attr( {
				role: 'option',
				'aria-selected': String( !!atual ),
				title: atalaia.msg( 'interface-risco', it.pontos || 0 ) + ( ( it.motivos || [] ).length ? ' — ' + it.motivos.join( ' · ' ) : '' )
			} ),
		$titulo = el( 'span', 'atalaia-entrada-titulo' ).append( el( 'span', 'atalaia-entrada-pagina', it.pagina ) ),
		$sub = el( 'span', 'atalaia-entrada-sub' );

	if ( it.novo ) {
		el( 'span', 'atalaia-pilula atalaia-pilula-acento', atalaia.msg( 'interface-nova' ) ).appendTo( $titulo );
	}
	$sub.append(
		el( 'span', 'atalaia-entrada-usuario', it.usuario ),
		el( 'span', 'atalaia-sep', '·' ),
		el( 'span', it.delta < 0 ? 'atalaia-menos' : 'atalaia-mais', delta( it.delta ) ),
		el( 'span', 'atalaia-sep', '·' ),
		document.createTextNode( hora( it.horario ) + ( it.contagem > 1 ? ' · ×' + it.contagem : '' ) )
	);
	$li.append( $titulo, $sub );
	if ( !atual ) {
		atalaia.pressionavel( $li, function () {
			self.abrir( it );
		} );
	}
	return $li;
};

App.prototype.renderLista = function () {
	var self = this;

	this.$lista.empty();
	// A edição em análise fica no topo, marcada; as demais são a fila
	if ( this.atual ) {
		this.entrada( this.atual, true ).appendTo( this.$lista );
	}
	this.fila.itens.forEach( function ( it ) {
		self.entrada( it, false ).appendTo( self.$lista );
	} );
	if ( !this.fila.tamanho() && !this.atual ) {
		el( 'li', 'atalaia-lista-vazia', atalaia.msg( 'interface-fila-vazia' ) ).appendTo( this.$lista );
	}
};

/* ---------------- Navegação ---------------- */

/** Abre uma edição nova (tirada da fila), entrando no histórico */
App.prototype.abrir = function ( item ) {
	this.fila.tirar( item );
	this.hist = this.hist.slice( 0, this.pos + 1 );
	this.hist.push( item );
	if ( this.hist.length > HISTORICO ) {
		this.hist.shift();
	}
	this.pos = this.hist.length - 1;
	this.contas.analisadas++;
	this.mostrar( item );
	this.estado();
};

App.prototype.proxima = function () {
	var prox;

	if ( this.pos < this.hist.length - 1 ) {
		this.pos++;
		this.mostrar( this.hist[ this.pos ] );
		return;
	}
	prox = this.fila.primeiro();
	if ( prox ) {
		this.abrir( prox );
	} else {
		this.atual = null;
		this.mostrar( null );
	}
};

App.prototype.anterior = function () {
	if ( this.pos > 0 && this.hist.length ) {
		this.pos = Math.min( this.pos, this.hist.length ) - 1;
		this.mostrar( this.hist[ this.pos ] );
	} else {
		atalaia.avisar( atalaia.msg( 'interface-sem-anterior' ) );
	}
};

App.prototype.pausar = function () {
	this.consulta.pausar();
	this.estado();
};

App.prototype.ignorar = function ( usuario ) {
	var lista = atalaia.listaUsuarios( cfg().listaBranca.concat( [ usuario ] ) ),
		n = this.fila.removerUsuario( usuario );

	atalaia.salvarPreferencias( { listaBranca: lista } );
	atalaia.avisar( atalaia.msg( 'interface-ignorado', usuario, n ) );
	this.renderLista();
	this.estado();
	if ( this.atual && this.atual.usuario === usuario ) {
		this.proxima();
	}
};

/* ---------------- Edição em análise ---------------- */

App.prototype.mostrar = function ( item ) {
	var self = this;

	this.atual = item;
	this.$status.empty().attr( 'class', 'atalaia-status' );
	this.$vazio.toggle( !item );
	this.$cab.toggle( !!item );
	this.$diffCab.toggle( !!item );
	this.$diff.empty();
	this.renderLista();
	if ( !item ) {
		this.$cab.empty();
		this.renderBarra();
		mw.hook( 'atalaia.item' ).fire( null, this );
		return;
	}
	this.renderCabecalho( item );
	this.renderBarra();
	if ( item.ultimoStatus ) {
		this.status( item, item.ultimoStatus[ 0 ], item.ultimoStatus[ 1 ] );
	}
	this.carregarDiff( item );
	// Nível de aviso do usuário (para a ficha e para a pontuação das próximas)
	atalaia.operacoes.discussao( item.usuario ).then( function () {
		if ( self.atual === item ) {
			self.renderCabecalho( item );
		}
	} );
	// Pré-carrega os diffs das próximas
	this.fila.itens.slice( 0, 2 ).forEach( function ( it ) {
		self.diff( it );
	} );
	mw.hook( 'atalaia.item' ).fire( item, this );
};

App.prototype.carregarDiff = function ( item ) {
	var self = this;

	this.$diff.empty().append( el( 'p', 'atalaia-carregando', atalaia.msg( 'core-carregando' ) ) );
	this.diff( item ).then( function ( d ) {
		if ( self.atual === item ) {
			self.renderDiff( d );
		}
	}, function ( c, dados ) {
		if ( self.atual === item ) {
			self.$diff.empty().append( el( 'p', 'atalaia-erro', atalaia.msg( 'interface-erro-diff', atalaia.erro( c, dados ) ) ) );
		}
	} );
};

App.prototype.diff = function ( item ) {
	var unificado = cfg().diff.estilo === 'unificado',
		chave = 'diff:' + ( unificado ? 'u:' : '' ) + item.oldRevid + '-' + item.revid;

	return atalaia.memo( chave, function () {
		if ( !item.oldRevid ) {
			return atalaia.api.get( {
				action: 'query',
				revids: item.revid,
				prop: 'revisions',
				rvprop: 'content',
				rvslots: 'main'
			} ).then( function ( d ) {
				var p = ( ( d.query && d.query.pages ) || [] )[ 0 ] || {},
					r = ( p.revisions || [] )[ 0 ];

				return { novo: r ? r.slots.main.content : '' };
			} );
		}
		return atalaia.api.get( {
			action: 'compare',
			fromrev: item.oldRevid,
			torev: item.revid,
			prop: 'diff',
			difftype: unificado ? 'inline' : 'table'
		} ).then( function ( d ) {
			return { corpo: ( d.compare && d.compare.body ) || '', unificado: unificado };
		} );
	} );
};

App.prototype.renderDiff = function ( d ) {
	this.$diff.empty();
	if ( d.novo !== undefined ) {
		el( 'p', 'atalaia-dica', atalaia.msg( 'interface-pagina-nova' ) ).appendTo( this.$diff );
		el( 'pre', 'atalaia-novo', d.novo.length > 20000 ? d.novo.slice( 0, 20000 ) + '\n…' : d.novo ).appendTo( this.$diff );
		return;
	}
	if ( !d.corpo ) {
		el( 'p', 'atalaia-dica', atalaia.msg( 'interface-diff-vazio' ) ).appendTo( this.$diff );
		return;
	}
	// O corpo vem pronto (e sanitizado) do próprio MediaWiki, como em Especial:Diff
	if ( d.unificado ) {
		$( '<table class="diff diff-type-inline"></table>' ).append( $( '<tbody></tbody>' ).html( d.corpo ) ).appendTo( this.$diff );
		return;
	}
	$( '<table class="diff diff-type-table"></table>' ).append(
		'<colgroup><col class="diff-marker"><col class="diff-content"><col class="diff-marker"><col class="diff-content"></colgroup>',
		$( '<tbody></tbody>' ).html( d.corpo )
	).appendTo( this.$diff );
};

function pilula( texto, tipo, dica ) {
	return el( 'span', 'atalaia-pilula' + ( tipo ? ' atalaia-pilula-' + tipo : '' ), texto ).attr( 'title', dica || null );
}

App.prototype.renderCabecalho = function ( item ) {
	var info = item.info,
		nivel = atalaia.niveis[ item.usuario ],
		$l1 = el( 'div', 'atalaia-cab-pagina' ),
		$l2 = el( 'div', 'atalaia-cab-usuario' ),
		$l3 = el( 'div', 'atalaia-cab-resumo' ),
		risco = faixaPontos( item.pontos || 0 ),
		dados = [];

	/* Linha 1: página, ligações e pílulas */
	$l1.append(
		link( item.pagina, item.pagina, null, 'atalaia-cab-titulo' ),
		link( '', 'Special:Diff/' + ( item.oldRevid ? item.oldRevid + '/' : '' ) + item.revid, null, 'atalaia-cab-externo' )
			.attr( { title: atalaia.msg( 'interface-abrir-diff' ), 'aria-label': atalaia.msg( 'interface-abrir-diff' ) } ).append( atalaia.icone( 'externo' ) ),
		pilula( delta( item.delta ) + ' B', item.delta < 0 ? 'menos' : 'mais' ),
		item.contagem > 1 ? pilula( atalaia.msg( 'interface-contagem', item.contagem ) ) : null,
		item.novo ? pilula( atalaia.msg( 'interface-nova' ), 'acento' ) : null,
		item.ores.dano !== null ? pilula( atalaia.msg( 'interface-ores', Math.round( item.ores.dano * 100 ) ), item.ores.dano >= 0.5 ? 'menos' : '',
			item.ores.boaFe === null ? null : atalaia.msg( 'interface-ores-dica', Math.round( item.ores.dano * 100 ), Math.round( ( 1 - item.ores.boaFe ) * 100 ) ) ) : null,
		el( 'span', 'atalaia-espaco' ),
		pilula( atalaia.msg( 'interface-risco', item.pontos || 0 ), 'risco-' + risco,
			( item.motivos || [] ).join( ' · ' ) || atalaia.msg( 'interface-sem-motivos' ) )
	);

	/* Linha 2: usuário */
	$l2.append(
		atalaia.icone( item.anonimo ? 'ip' : item.temporario ? 'temporario' : 'usuario' ),
		link( item.usuario, 'Special:Contributions/' + item.usuario, null, 'atalaia-cab-nome' )
	);
	if ( item.anonimo ) {
		dados.push( atalaia.msg( 'interface-ip' ) );
	} else if ( item.temporario ) {
		dados.push( atalaia.msg( 'interface-temporario' ) );
	} else if ( info ) {
		dados.push( atalaia.msg( 'interface-edicoes', ( info.editcount || 0 ).toLocaleString(), info.editcount || 0 ) );
		if ( info.registration ) {
			dados.push( atalaia.msg( 'interface-desde', new Date( info.registration ).toLocaleDateString() ) );
		}
	}
	dados.forEach( function ( d ) {
		$l2.append( el( 'span', 'atalaia-sep', '·' ), el( 'span', 'atalaia-suave', d ) );
	} );
	if ( info ) {
		( info.groups || [] ).filter( function ( g ) {
			return [ 'sysop', 'eliminator', 'rollbacker', 'autoreviewer', 'bot' ].indexOf( g ) !== -1;
		} ).forEach( function ( g ) {
			$l2.append( pilula( g ) );
		} );
	}
	if ( nivel && nivel.nivel ) {
		$l2.append( pilula( atalaia.msg( 'interface-nivel-aviso', nivel.nivel, nivel.aviso ? nivel.aviso.label : '' ), nivel.nivel >= 3 ? 'menos' : 'aviso' ) );
	}
	$l2.append( el( 'span', 'atalaia-espaco' ),
		link( atalaia.msg( 'interface-discussao' ), atalaia.discussao( item.usuario ), null, 'atalaia-ligacao-suave' ),
		link( atalaia.msg( 'interface-historico' ), item.pagina, { action: 'history' }, 'atalaia-ligacao-suave' ) );

	/* Linha 3: resumo (parsedcomment: HTML gerado e sanitizado pelo MediaWiki) e etiquetas */
	if ( item.resumoHtml ) {
		$l3.append( el( 'span', 'atalaia-resumo-texto' ).html( item.resumoHtml ) ).find( 'a' ).attr( { target: '_blank', rel: 'noopener' } );
	} else {
		$l3.append( el( 'span', 'atalaia-resumo-texto atalaia-suave', atalaia.msg( 'interface-sem-resumo' ) ) );
	}
	item.etiquetas.forEach( function ( t ) {
		$l3.append( pilula( t, 'etiqueta' ) );
	} );

	this.$cab.empty().append( $l1, $l2, $l3 );
};

/* ---------------- Barra de ações ---------------- */

App.prototype.modoRonda = function () {
	return cfg().barra.modo === 'ronda' && this.rondaNaTela();
};

/** A barra do Ronda pode ser montada aqui (tela cheia, Ronda 0.7.25 ou mais novo) */
App.prototype.rondaNaTela = function () {
	return comRonda( this.modo ) && atalaia.ronda.barraDisponivel();
};

App.prototype.renderBarra = function () {
	var self = this,
		item = this.atual,
		modoRonda = this.modoRonda(),
		grupoAnterior = null,
		itens = modoRonda ?
			[ 'anterior', 'proxima' ].map( function ( id ) {
				return { acao: atalaia.acao( id ), ativo: true };
			} ) :
			itensBarra( this.modo );

	this.$barra.empty().toggleClass( 'atalaia-barra-rotulos', !!cfg().barra.rotulos ).toggleClass( 'atalaia-barra-nav', modoRonda );
	this.$acoes.toggleClass( 'atalaia-acoes-ronda', modoRonda && !!item );
	itens.forEach( function ( it ) {
		var a = it.acao,
			ok = !!item || a.id === 'proxima',
			tecla = teclaDe( a.id ),
			$b;

		if ( !it.ativo ) {
			return;
		}
		try {
			ok = ok && ( !a.disponivel || a.disponivel( item ) );
		} catch ( e ) {
			ok = false;
		}
		// Separador entre grupos (reverter | usuário | página | navegar | ligações | Ronda)
		if ( grupoAnterior !== null && a.grupo !== grupoAnterior ) {
			el( 'span', 'atalaia-barra-sep' ).attr( 'aria-hidden', 'true' ).appendTo( self.$barra );
		}
		grupoAnterior = a.grupo || '';
		$b = $( '<button type="button" class="atalaia-botao"></button>' )
			.addClass( 'atalaia-botao-' + a.id + ( a.tipo ? ' atalaia-tipo-' + a.tipo : '' ) + ( a.origem === 'ronda' ? ' atalaia-de-ronda' : '' ) )
			.attr( {
				title: a.label + ( tecla ? ' (' + nomeTecla( tecla ) + ')' : '' ) + ( a.title ? ' — ' + a.title : '' ),
				'aria-label': a.label,
				'aria-keyshortcuts': tecla ? nomeTecla( tecla ) : null
			} )
			.prop( 'disabled', !ok )
			.append( atalaia.icone( a.icon ) )
			.on( 'click', function () {
				self.executar( a );
			} );
		if ( cfg().barra.rotulos ) {
			el( 'span', 'atalaia-botao-rotulo', a.label ).appendTo( $b );
		}
		// Dica com a tecla (no lugar da dica nativa, que demora a aparecer)
		$b.append( el( 'span', 'atalaia-dica-flutuante' ).append(
			document.createTextNode( a.label ),
			tecla ? el( 'kbd', '', nomeTecla( tecla ) ) : null
		) );
		$b.appendTo( self.$barra );
	} );

	// Barra do Ronda: visível no modo 'ronda'; no modo de ícones fica montada,
	// escondida, só para receber os painéis dos módulos do Ronda (Informações etc.)
	if ( this.rondaNaTela() && item ) {
		atalaia.ronda.montarBarra( this.$ronda, item, !modoRonda );
	} else {
		this.$ronda.empty();
	}
};

App.prototype.executar = function ( acao ) {
	var item = this.atual;

	if ( !item && acao.id !== 'proxima' && acao.id !== 'pausar' ) {
		return;
	}
	if ( item && acao.disponivel && !acao.disponivel( item ) ) {
		return;
	}
	try {
		acao.executar( item, this );
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error( '[Atalaia] ação "' + acao.id + '":', e );
		this.status( item, 'erro', atalaia.msg( 'acoes-falhou', e.message ) );
	}
};

/** Mensagem de estado da edição (ok, aviso, erro ou em andamento) */
App.prototype.status = function ( item, tipo, texto ) {
	if ( !item ) {
		return;
	}
	item.ultimoStatus = [ tipo, texto ];
	if ( item === this.atual ) {
		this.$status.attr( 'class', 'atalaia-status' + ( tipo ? ' atalaia-status-' + tipo : '' ) ).text( texto );
	}
	if ( tipo === 'erro' ) {
		atalaia.avisar( texto, 'error' );
	}
};

/** Depois de uma ação concluída: conta na sessão e vai para a próxima, se a opção estiver ligada */
App.prototype.depois = function ( item, acao ) {
	if ( /^reverter/.test( acao ) && !/^reverter/.test( item.tratado || '' ) ) {
		this.contas.revertidas++;
	}
	if ( acao === 'avisar' || acao === 'reverter-avisar' ) {
		this.contas.avisos++;
	}
	item.tratado = acao;
	this.rodape();
	if ( cfg().revert.proxima && item === this.atual ) {
		this.proxima();
	}
};

/* ---------------- Teclado ---------------- */

App.prototype.ligarTeclado = function () {
	var self = this;

	$( document ).on( 'keydown.atalaia', function ( e ) {
		var alvo = e.target,
			id, acao, todas;

		if ( e.ctrlKey || e.metaKey || e.altKey || e.isDefaultPrevented() ) {
			return;
		}
		if ( /^(input|textarea|select)$/i.test( alvo.tagName ) || alvo.isContentEditable ) {
			return;
		}
		if ( $( '.ui-dialog:visible' ).length ) {
			return;
		}
		// Na faixa, só com o foco dentro dela (para não roubar as teclas da página)
		if ( self.modo === 'faixa' && !$.contains( self.$root[ 0 ], alvo ) ) {
			return;
		}
		id = mapaAtalhos()[ String( e.key ).toLowerCase() ];
		if ( !id ) {
			return;
		}
		todas = atalaia.acoes.concat( comRonda( self.modo ) ? atalaia.ronda.acoes() : [] );
		acao = todas.filter( function ( a ) {
			return a.id === id;
		} )[ 0 ];
		if ( acao ) {
			e.preventDefault();
			self.executar( acao );
		}
	} );
};

/* ---------------- Personalizar a barra ---------------- */

App.prototype.personalizar = function () {
	var self = this,
		itens = itensBarra( this.modo ),
		temRonda = this.rondaNaTela(),
		$modo = $( '<select class="atalaia-campo"></select>' ),
		$rotulos = $( '<input type="checkbox">' ).prop( 'checked', !!cfg().barra.rotulos ),
		$tabela = $( '<table class="atalaia-personalizar"></table>' ),
		$dlg;

	$modo.append(
		$( '<option value="icones"></option>' ).text( atalaia.msg( 'interface-modo-icones' ) ),
		$( '<option value="ronda"></option>' ).text( atalaia.msg( 'interface-modo-ronda' ) ).prop( 'disabled', !temRonda )
	).val( temRonda ? cfg().barra.modo : 'icones' );

	function linha( it ) {
		var a = it.acao,
			$tr = $( '<tr></tr>' ).data( 'id', a.id ),
			$tecla = $( '<input type="text" class="atalaia-tecla" maxlength="12">' ).val( nomeTecla( teclaDe( a.id ) ) ).data( 'tecla', teclaDe( a.id ) );

		$tecla.on( 'keydown', function ( e ) {
			if ( e.key === 'Tab' ) {
				return;
			}
			e.preventDefault();
			if ( e.key === 'Backspace' || e.key === 'Delete' ) {
				$tecla.val( '' ).data( 'tecla', '' );
			} else if ( !e.ctrlKey && !e.metaKey && !e.altKey ) {
				$tecla.val( nomeTecla( e.key.toLowerCase() ) ).data( 'tecla', e.key.toLowerCase() );
			}
		} );
		$tr.append(
			$( '<td></td>' ).append( $( '<input type="checkbox" class="atalaia-ativo">' ).prop( 'checked', it.ativo ) ),
			$( '<td></td>' ).append( atalaia.icone( a.icon ) ),
			$( '<td></td>' ).text( a.label ).append( a.origem === 'ronda' ? el( 'span', 'atalaia-etiqueta', atalaia.msg( 'interface-do-ronda' ) ) : null ),
			$( '<td></td>' ).append( $tecla ),
			$( '<td class="atalaia-mover"></td>' ).append(
				atalaia.pressionavel( $( '<span></span>' ).attr( 'title', atalaia.msg( 'interface-subir' ) ).append( atalaia.icone( 'subir' ) ), function () {
					$tr.prev().before( $tr );
				} ),
				atalaia.pressionavel( $( '<span></span>' ).attr( 'title', atalaia.msg( 'interface-descer' ) ).append( atalaia.icone( 'descer' ) ), function () {
					$tr.next().after( $tr );
				} )
			)
		);
		return $tr;
	}

	$tabela.append(
		$( '<thead></thead>' ).append( $( '<tr></tr>' ).append(
			el( 'th', '', atalaia.msg( 'interface-mostrar' ) ), el( 'th' ),
			el( 'th', '', atalaia.msg( 'interface-acao' ) ), el( 'th', '', atalaia.msg( 'interface-tecla' ) ), el( 'th' ) ) ),
		$( '<tbody></tbody>' ).append( itens.map( linha ) )
	);

	function salvar() {
		var ordem = [],
			atalhos = {},
			padrao = atalaia.catalogo.atalhos,
			pausa = teclaDe( 'pausar' );

		$tabela.find( 'tbody tr' ).each( function () {
			var $tr = $( this ),
				id = $tr.data( 'id' ),
				tecla = $tr.find( '.atalaia-tecla' ).data( 'tecla' ) || '';

			ordem.push( { id: id, ativo: $tr.find( '.atalaia-ativo' ).prop( 'checked' ) } );
			if ( tecla !== ( padrao[ id ] || '' ) ) {
				atalhos[ id ] = tecla;
			}
		} );
		if ( pausa !== ( padrao.pausar || '' ) ) {
			atalhos.pausar = pausa;
		}
		atalaia.salvarPreferencias( {
			'barra.modo': $modo.val(),
			'barra.rotulos': $rotulos.prop( 'checked' ),
			'barra.itens': ordem,
			atalhos: atalhos
		} ).then( null, function ( c, d ) {
			atalaia.avisar( atalaia.msg( 'interface-erro-salvar', atalaia.erro( c, d ) ), 'error' );
		} );
		atalaia.fechar( $dlg );
		self.renderBarra();
	}

	$dlg = atalaia.dialogo( {
		title: atalaia.msg( 'interface-personalizar' ),
		width: 560,
		content: [
			$( '<label class="atalaia-linha"></label>' ).append( $( '<span></span>' ).text( atalaia.msg( 'interface-modo-barra' ) ), $modo ),
			temRonda ? null : el( 'p', 'atalaia-dica', atalaia.msg( 'interface-sem-ronda' ) ),
			$( '<label class="atalaia-check"></label>' ).append( $rotulos, document.createTextNode( ' ' + atalaia.msg( 'interface-rotulos' ) ) ),
			el( 'p', 'atalaia-dica', atalaia.msg( 'interface-personalizar-dica' ) ),
			$tabela
		],
		buttons: [
			{ text: atalaia.msg( 'core-salvar' ), 'class': 'ui-priority-primary ui-button-blue', click: salvar },
			{ text: atalaia.msg( 'interface-restaurar-padrao' ), click: function () {
				atalaia.salvarPreferencias( { 'barra.itens': null, 'barra.rotulos': false, 'barra.modo': 'icones', atalhos: {} } );
				atalaia.fechar( $dlg );
				self.renderBarra();
			} },
			{ text: atalaia.msg( 'core-cancelar' ), click: function () {
				atalaia.fechar( $dlg );
			} }
		]
	} );
	return $dlg;
};

/* ---------------- Preferências ---------------- */

/** Campos: [ caminho, mensagem, tipo, opções ] ou { secao } */
function campos() {
	return [
		{ secao: 'interface-secao-fila' },
		[ 'fila.intervalo', 'pref-intervalo', 'numero' ],
		[ 'fila.limite', 'pref-limite', 'numero' ],
		[ 'fila.dominios', 'pref-dominios', 'lista' ],
		[ 'fila.usuarios', 'pref-usuarios', 'select', [ [ 'todos', 'pref-usuarios-todos' ], [ 'anonimos', 'pref-usuarios-anonimos' ],
			[ 'registrados', 'pref-usuarios-registrados' ], [ 'novatos', 'pref-usuarios-novatos' ] ] ],
		[ 'fila.novato', 'pref-novato', 'numero' ],
		[ 'fila.naoPatrulhadas', 'pref-nao-patrulhadas', 'check' ],
		[ 'fila.novas', 'pref-novas', 'check' ],
		[ 'fila.robos', 'pref-robos', 'check' ],
		[ 'fila.proprias', 'pref-proprias', 'check' ],
		[ 'fila.minimo', 'pref-minimo', 'numero' ],
		[ 'fila.alerta', 'pref-alerta', 'numero' ],
		{ secao: 'interface-secao-acoes' },
		[ 'revert.proxima', 'pref-proxima', 'check' ],
		[ 'revert.patrol', 'pref-patrulhar', 'check' ],
		[ 'avisos.aposVandalismo', 'pref-apos-vandalismo', 'select', [ [ 'automatico', 'pref-apos-automatico' ],
			[ 'perguntar', 'pref-apos-perguntar' ], [ 'nunca', 'pref-apos-nunca' ] ] ],
		[ 'avisos.janela', 'pref-janela', 'numero' ],
		[ 'avisos.marca', 'pref-marca', 'check' ],
		[ 'avisos.confirmar', 'pref-confirmar', 'check' ],
		{ secao: 'interface-secao-ronda' },
		[ 'ronda.usar', 'pref-ronda-usar', 'check' ],
		[ 'ronda.avisar', 'pref-ronda-avisar', 'check' ],
		[ 'ronda.botao', 'pref-ronda-botao', 'check' ],
		{ secao: 'interface-secao-geral' },
		[ 'dryRun', 'pref-simulacao', 'check' ],
		[ 'listaBranca', 'pref-lista-branca', 'usuarios' ]
	].concat( window.atalaiaDesktop ? [
		// Só no aplicativo de desktop: guardado no próprio aplicativo, não na conta
		{ secao: 'interface-secao-aplicativo' },
		[ 'desktop.ronda', 'pref-desktop-ronda', 'check' ]
	] : [] );
}

/** Controle de um campo e a função que lê o valor dele */
function controle( c ) {
	var valor = c[ 0 ] === 'desktop.ronda' ? !!window.atalaiaDesktop.ronda : atalaia.obter( atalaia.config, c[ 0 ] ),
		$c;

	switch ( c[ 2 ] ) {
		case 'check':
			$c = $( '<input type="checkbox">' ).prop( 'checked', !!valor );
			return { $c: $c, ler: function () {
				return $c.prop( 'checked' );
			} };
		case 'numero':
			$c = $( '<input type="number" class="atalaia-campo atalaia-numero" min="0">' ).val( valor );
			return { $c: $c, ler: function () {
				var n = Number( $c.val() );

				return isNaN( n ) ? valor : n;
			} };
		case 'select':
			$c = $( '<select class="atalaia-campo"></select>' ).append( c[ 3 ].map( function ( o ) {
				return $( '<option></option>' ).val( o[ 0 ] ).text( atalaia.msg( o[ 1 ] ) );
			} ) ).val( valor );
			return { $c: $c, ler: function () {
				return $c.val();
			} };
		case 'lista':
			$c = $( '<input type="text" class="atalaia-campo">' ).val( [].concat( valor ).join( '|' ) );
			return { $c: $c, ler: function () {
				return $c.val().split( /[|,\s]+/ ).filter( function ( s ) {
					return /^-?\d+$/.test( s );
				} ).map( Number );
			} };
		default: // usuarios
			$c = $( '<textarea class="atalaia-campo" rows="4"></textarea>' ).val( [].concat( valor ).join( '\n' ) );
			return { $c: $c, ler: function () {
				return atalaia.listaUsuarios( $c.val() );
			} };
	}
}

App.prototype.preferencias = function () {
	var self = this,
		lidos = [],
		$form = el( 'div', 'atalaia-preferencias' ),
		$dlg;

	campos().forEach( function ( c ) {
		var ctl, $linha;

		if ( c.secao ) {
			el( 'h3', 'atalaia-secao', atalaia.msg( c.secao ) ).appendTo( $form );
			return;
		}
		ctl = controle( c );
		lidos.push( [ c[ 0 ], ctl.ler ] );
		$linha = c[ 2 ] === 'check' ?
			$( '<label class="atalaia-check"></label>' ).append( ctl.$c, document.createTextNode( ' ' + atalaia.msg( c[ 1 ] ) ) ) :
			$( '<label class="atalaia-linha"></label>' ).append( $( '<span></span>' ).text( atalaia.msg( c[ 1 ] ) ), ctl.$c );
		$linha.appendTo( $form );
	} );

	function salvar() {
		var mudancas = {},
			recarregar = false;

		lidos.forEach( function ( l ) {
			var v = l[ 1 ]();

			if ( l[ 0 ] === 'desktop.ronda' ) {
				if ( v !== !!window.atalaiaDesktop.ronda ) {
					window.atalaiaDesktop.definirRonda( v );
					atalaia.avisar( atalaia.msg( 'interface-salvo-recarregar' ) );
				}
				return;
			}
			if ( JSON.stringify( v ) !== JSON.stringify( atalaia.obter( atalaia.config, l[ 0 ] ) ) ) {
				mudancas[ l[ 0 ] ] = v;
				recarregar = recarregar || l[ 0 ] === 'dryRun' || l[ 0 ].indexOf( 'ronda.' ) === 0;
			}
		} );
		atalaia.fechar( $dlg );
		if ( !Object.keys( mudancas ).length ) {
			return;
		}
		atalaia.salvarPreferencias( mudancas ).then( function () {
			atalaia.avisar( atalaia.msg( recarregar ? 'interface-salvo-recarregar' : 'interface-salvo' ) );
		}, function ( c, d ) {
			atalaia.avisar( atalaia.msg( 'interface-erro-salvar', atalaia.erro( c, d ) ), 'error' );
		} );
		if ( mudancas[ 'fila.alerta' ] > 0 ) {
			atalaia.pedirNotificacoes();
		}
		self.reconfigurar();
	}

	$dlg = atalaia.dialogo( {
		title: atalaia.msg( 'interface-preferencias' ),
		width: 560,
		content: $form,
		buttons: [
			{ text: atalaia.msg( 'core-salvar' ), 'class': 'ui-priority-primary ui-button-blue', click: salvar },
			{ text: atalaia.msg( 'core-cancelar' ), click: function () {
				atalaia.fechar( $dlg );
			} }
		]
	} );
	return $dlg;
};

/** Aplica as preferências da fila sem recarregar (os filtros valem a partir da próxima consulta) */
App.prototype.reconfigurar = function () {
	var c = cfg(),
		eu = mw.config.get( 'wgUserName' );

	this.fila.opts.ordem = c.fila.ordem;
	this.fila.opts.maximo = c.fila.maximo;
	this.fila.opts.minimo = c.fila.minimo;
	this.fila.itens = this.fila.itens.filter( function ( it ) {
		return atalaia.fila.passa( it, it.info, c.fila, { eu: eu, listaBranca: c.listaBranca } ) && it.pontos >= c.fila.minimo;
	} );
	this.fila.ordenar();
	this.renderLista();
	this.renderBarra();
	this.estado();
};

/* ================================================================== *
 * Notificações do sistema (navegador ou aplicativo de desktop)
 * ================================================================== */

atalaia.pedirNotificacoes = function () {
	if ( window.Notification && window.Notification.permission === 'default' ) {
		window.Notification.requestPermission();
	}
};

atalaia.notificarSistema = function ( titulo, texto ) {
	var tauri = window.__TAURI__;

	try {
		if ( tauri && tauri.notification && tauri.notification.sendNotification ) {
			tauri.notification.sendNotification( { title: titulo, body: texto } );
		} else if ( window.Notification && window.Notification.permission === 'granted' ) {
			// eslint-disable-next-line no-new
			new window.Notification( titulo, { body: texto, tag: 'atalaia' } );
		}
	} catch ( e ) {}
};

/* ================================================================== *
 * Montagem
 * ================================================================== */

/**
 * Monta a tela.
 * @param {string} modo 'tela' | 'faixa'
 * @param {jQuery} [$alvo] Onde montar a faixa
 * @return {App}
 */
atalaia.montar = function ( modo, $alvo ) {
	atalaia.desmontar();
	atalaia.app = new App( modo, $alvo );
	atalaia.app.iniciar();
	return atalaia.app;
};

atalaia.desmontar = function () {
	if ( atalaia.app ) {
		atalaia.app.destruir();
		atalaia.app = null;
	}
};

atalaia.interface = { itensBarra: itensBarra, mapaAtalhos: mapaAtalhos, nomeTecla: nomeTecla, App: App };

}( window.atalaia ) );
