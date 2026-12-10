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
	this.modo = modo;
	this.$alvo = $alvo || null;
	this.atual = null;
	this.hist = [];
	this.pos = -1;
	this.diffs = {};
	// Versões já vistas, comuns a todas as filas (uma edição vista numa não volta em outra)
	this.vistos = {};
	this.filas = {};
	this.ordemFilas = [];
	this.contas = { analisadas: 0, revertidas: 0, avisos: 0, puladas: 0 };
	this.criarFilas();
}

/* ---------------- Filas (abas) ---------------- */

/** Definição completa de uma fila, com os valores padrão */
function defFila( def ) {
	var d = $.extend( { fonte: 'recentes', dominios: [ 0 ], usuarios: 'todos', minimo: 0, ordem: cfg().fila.ordem || 'tempo', novas: true },
		def, { novato: cfg().fila.novato } );

	// Filas salvas antes: a pt.wikipedia não tem mais edições de IPs nem de contas
	// temporárias nas páginas, então esses filtros viram "todos"
	if ( d.usuarios !== 'novatos' ) {
		d.usuarios = 'todos';
	}
	if ( d.id === 'novatos' && d.nome === 'IPs e novatos' ) {
		d.nome = 'Novatos';
	}
	return d;
}

/** Cria (ou recria) uma fila a partir da definição, sem iniciar a consulta */
App.prototype.criarFila = function ( def ) {
	var self = this,
		fq = { def: defFila( def ) };

	if ( this.filas[ def.id ] ) {
		this.filas[ def.id ].consulta.parar();
	}
	fq.fila = new atalaia.fila.Fila( { ordem: fq.def.ordem, maximo: cfg().fila.maximo, minimo: fq.def.minimo || 0, vistos: this.vistos } );
	fq.consulta = new atalaia.fila.Consulta( function ( itens ) {
		self.chegaram( fq, itens );
	}, {
		def: fq.def,
		// Filas em segundo plano consultam 4 vezes mais devagar
		fator: function () {
			return fq === self.filaAtual() ? 1 : 4;
		},
		erro: function ( msg ) {
			if ( fq === self.filaAtual() ) {
				self.estado( atalaia.msg( 'interface-erro-consulta', msg ), true );
			}
		},
		ok: function () {
			if ( fq === self.filaAtual() && self.ultimoErro ) {
				self.estado();
			}
		}
	} );
	this.filas[ def.id ] = fq;
	return fq;
};

App.prototype.criarFilas = function () {
	var self = this,
		defs = ( cfg().filas && cfg().filas.length ) ? cfg().filas : atalaia.padrao.filas;

	Object.keys( this.filas ).forEach( function ( id ) {
		self.filas[ id ].consulta.parar();
	} );
	this.filas = {};
	this.ordemFilas = defs.map( function ( d ) {
		return d.id;
	} );
	defs.forEach( function ( d ) {
		self.criarFila( d );
	} );
	this.ativa = this.filas[ cfg().filaAtiva ] ? cfg().filaAtiva : this.ordemFilas[ 0 ];
	this.fila = this.filas[ this.ativa ].fila;
	this.consulta = this.filas[ this.ativa ].consulta;
};

App.prototype.filaAtual = function () {
	return this.filas[ this.ativa ];
};

App.prototype.cadaFila = function ( fn ) {
	var self = this;

	this.ordemFilas.forEach( function ( id ) {
		if ( self.filas[ id ] ) {
			fn( self.filas[ id ], id );
		}
	} );
};

App.prototype.trocarFila = function ( id ) {
	if ( !this.filas[ id ] || id === this.ativa ) {
		return;
	}
	this.ativa = id;
	this.fila = this.filas[ id ].fila;
	this.consulta = this.filas[ id ].consulta;
	this.$ordem.val( this.filas[ id ].def.ordem );
	atalaia.salvarPreferencias( { filaAtiva: id } );
	this.consulta.agora();
	this.renderAbas();
	this.renderLista();
	this.estado();
	if ( !this.atual ) {
		this.proxima();
	}
};

/** Abas das filas, com a contagem de cada uma */
App.prototype.renderAbas = function () {
	var self = this;

	if ( !this.$abas ) {
		return;
	}
	this.$abas.empty();
	this.cadaFila( function ( fq, id ) {
		atalaia.pressionavel( $( '<span class="atalaia-aba" role="tab"></span>' )
			.toggleClass( 'atalaia-aba-ativa', id === self.ativa )
			.attr( { 'aria-selected': String( id === self.ativa ), title: atalaia.msg( 'interface-aba-dica' ) } )
			.append( el( 'span', 'atalaia-aba-nome', fq.def.nome || id ), el( 'span', 'atalaia-aba-n', String( fq.fila.tamanho() ) ) ), function () {
			self.trocarFila( id );
		} ).on( 'dblclick', function () {
			self.editarFila( id );
		} ).appendTo( self.$abas );
	} );
	atalaia.pressionavel( $( '<span class="atalaia-aba atalaia-aba-nova"></span>' )
		.attr( { title: atalaia.msg( 'interface-nova-fila' ), 'aria-label': atalaia.msg( 'interface-nova-fila' ) } )
		.append( atalaia.icone( 'adicionar' ) ), function () {
		self.editarFila( null );
	} ).appendTo( this.$abas );
};

App.prototype.iniciar = function () {
	var self = this;

	this.construir();
	this.renderBarra();
	this.renderLista();
	this.estado();
	this.ligarTeclado();
	// As filas começam depois de ler os filtros de edições (ou de 5 s sem resposta)
	this.iniciarFiltros().always( function () {
		if ( !self.parado ) {
			self.cadaFila( function ( fq ) {
				fq.consulta.iniciar();
			} );
		}
	} );
	// "Atualizado há N s" no rodapé
	this.relogio = setInterval( function () {
		self.rodape();
	}, 1000 );
	mw.hook( 'atalaia.app' ).fire( this );
};

/**
 * Lê os filtros de edições e passa a relê-los a cada filtros.recarregar minutos (as
 * mudanças feitas na página, à mão ou em outra janela, valem sem recarregar a tela).
 * Resolve quando terminar a primeira leitura ou em 5 s, o que vier antes.
 */
App.prototype.iniciarFiltros = function () {
	var self = this,
		pronto = $.Deferred(),
		minutos = Number( ( cfg().filtros || {} ).recarregar );

	setTimeout( pronto.resolve, 5000 );
	atalaia.filtros.carregar().always( pronto.resolve );
	if ( minutos > 0 ) {
		this.timerFiltros = setInterval( function () {
			var antes = JSON.stringify( atalaia.filtros.ativos().map( atalaia.filtros.paraGravar ) );

			atalaia.filtros.carregar().then( function () {
				if ( JSON.stringify( atalaia.filtros.ativos().map( atalaia.filtros.paraGravar ) ) !== antes ) {
					self.reaplicarFiltros();
				}
			} );
		}, minutos * 60000 );
	}
	return pronto.promise();
};

/**
 * Avalia de novo, com os filtros atuais, as edições que já estão nas filas e a
 * aberta (depois de mudar os filtros). Sem som nem notificação.
 */
App.prototype.reaplicarFiltros = function () {
	var self = this;

	function atualizar() {
		if ( self.parado ) {
			return;
		}
		self.cadaFila( function ( fq ) {
			fq.fila.itens = fq.fila.itens.filter( function ( it ) {
				return !it.ocultado;
			} );
			fq.fila.ordenar();
		} );
		if ( self.atual ) {
			self.renderCabecalho( self.atual );
		}
		self.renderAbas();
		self.renderLista();
		self.estado();
	}

	this.cadaFila( function ( fq ) {
		fq.fila.itens.forEach( function ( it ) {
			var r = atalaia.filtros.verificar( it );

			if ( r.pendentes.length ) {
				atalaia.filtros.completar( it, r ).then( atualizar );
			}
		} );
	} );
	if ( this.atual ) {
		atalaia.filtros.completar( this.atual, atalaia.filtros.verificar( this.atual ) ).then( atualizar );
	}
	atualizar();
};

App.prototype.destruir = function () {
	this.parado = true;
	clearInterval( this.timerFiltros );
	this.cadaFila( function ( fq ) {
		fq.consulta.parar();
	} );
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
	if ( atalaia.demo && atalaia.demo.ativo ) {
		el( 'span', 'atalaia-pilula atalaia-pilula-acento atalaia-pilula-demo' ).append(
			atalaia.icone( 'demo' ), document.createTextNode( atalaia.msg( 'interface-demo' ) + ' · ' ),
			$( '<a></a>' ).attr( 'href', mw.util.getUrl( atalaia.paginaApp() ) ).text( atalaia.msg( 'interface-demo-sair' ) )
		).attr( 'title', atalaia.msg( 'interface-demo-dica' ) ).appendTo( $topo );
	} else if ( cfg().dryRun ) {
		el( 'span', 'atalaia-pilula atalaia-pilula-aviso', atalaia.msg( 'core-simulacao' ) )
			.attr( 'title', atalaia.msg( 'core-simulacao-dica' ) ).appendTo( $topo );
	}

	$direita = el( 'span', 'atalaia-topo-direita' ).appendTo( $topo );
	if ( atalaia.demo && atalaia.demo.ativo ) {
		el( 'span', 'atalaia-conta' ).append( el( 'b', '', atalaia.demo.EU ) ).appendTo( $direita );
	} else if ( mw.user.isAnon() ) {
		// Sem login, dá para olhar a fila, mas não para agir
		$( '<a class="atalaia-botao-texto atalaia-primario"></a>' )
			.attr( { href: mw.util.getUrl( 'Special:UserLogin', { returnto: atalaia.paginaApp() } ), title: atalaia.msg( 'interface-sem-login' ) } )
			.text( atalaia.msg( 'interface-entrar' ) ).appendTo( $direita );
	} else if ( this.modo === 'tela' ) {
		el( 'span', 'atalaia-conta' ).append( el( 'b', '', eu ) ).appendTo( $direita );
	}
	if ( this.modo === 'tela' && atalaia.blocos ) {
		this.botaoTopo( 'blocos', atalaia.msg( 'interface-blocos' ), function () {
			atalaia.blocos.menu( self, $( this ) );
		} ).appendTo( $direita );
	}
	this.botaoTopo( 'filtros', atalaia.msg( 'filtros-titulo' ), function () {
		atalaia.filtros.dialogo( self );
	} ).addClass( 'atalaia-botao-filtros' ).appendTo( $direita );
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
	this.$abas = el( 'div', 'atalaia-abas' ).attr( { role: 'tablist', 'aria-label': atalaia.msg( 'interface-filas' ) } );
	this.$ordem = $( '<select class="atalaia-ordem"></select>' ).attr( { title: atalaia.msg( 'interface-ordem' ), 'aria-label': atalaia.msg( 'interface-ordem' ) } )
		.append( $( '<option value="pontuacao"></option>' ).text( atalaia.msg( 'interface-ordem-pontuacao' ) ),
			$( '<option value="tempo"></option>' ).text( atalaia.msg( 'interface-ordem-tempo' ) ) )
		.val( this.filaAtual().def.ordem )
		.on( 'change', function () {
			var valor = this.value;

			self.fila.opts.ordem = valor;
			self.filaAtual().def.ordem = valor;
			self.fila.ordenar();
			self.renderLista();
			self.salvarFilas();
		} );
	$filaCab = el( 'div', 'atalaia-cartao-cab' ).append(
		// Na tela cheia, o título "Fila" fica no cabeçalho do bloco
		this.modo === 'tela' && atalaia.blocos ? null : el( 'span', 'atalaia-rotulo', atalaia.msg( 'interface-fila-titulo' ) ),
		this.$contagem,
		this.$ordem,
		this.botaoTopo( 'filtrar', atalaia.msg( 'interface-editar-fila' ), function () {
			self.editarFila( self.ativa );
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

	this.$filaConteudo = el( 'div', 'atalaia-fila' ).append( this.$abas, $filaCab, this.$lista );
	if ( this.modo === 'tela' && atalaia.blocos ) {
		// Tela cheia: duas colunas de blocos (a Fila é um deles) e o painel no meio
		this.$esquerda = el( 'aside', 'atalaia-coluna atalaia-coluna-esquerda' ).attr( 'aria-label', atalaia.msg( 'interface-coluna-esquerda' ) );
		this.$direita = el( 'aside', 'atalaia-coluna atalaia-coluna-direita atalaia-blocos' ).attr( 'aria-label', atalaia.msg( 'interface-coluna-direita' ) );
		el( 'div', 'atalaia-corpo atalaia-com-colunas' ).append( this.$esquerda, this.$painel, this.$direita ).appendTo( this.$root );
		atalaia.blocos.montar( this.$esquerda, this.$direita, this, this.$filaConteudo );
	} else {
		el( 'div', 'atalaia-corpo' ).append(
			el( 'section', 'atalaia-cartao' ).append( this.$filaConteudo ),
			this.$painel
		).appendTo( this.$root );
	}
	this.renderAbas();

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

/* ---------------- Estatísticas (hoje e 7 dias, no rodapé) ---------------- */

var CHAVE_ESTATISTICAS = 'atalaia-estatisticas';

function doisDigitos( n ) {
	return ( n < 10 ? '0' : '' ) + n;
}

/** Dia local 'AAAA-MM-DD' de um instante (ms) */
function diaLocal( t ) {
	var d = new Date( t );

	return d.getFullYear() + '-' + doisDigitos( d.getMonth() + 1 ) + '-' + doisDigitos( d.getDate() );
}

/** { 'AAAA-MM-DD': { a, r, v } } guardado no navegador; vazio se não der para ler */
function lerEstatisticas() {
	try {
		return JSON.parse( window.localStorage.getItem( CHAVE_ESTATISTICAS ) ) || {};
	} catch ( e ) {
		return {};
	}
}

/**
 * Conta uma ação no dia de hoje: 'a' (analisada), 'r' (revertida) ou 'v' (aviso).
 * Fica só neste navegador; a demonstração não conta. Guarda 30 dias.
 */
function contarEstatistica( campo ) {
	var est, hoje, limite;

	if ( !cfg().estatisticas || ( atalaia.demo && atalaia.demo.ativo ) ) {
		return;
	}
	est = lerEstatisticas();
	hoje = diaLocal( Date.now() );
	limite = diaLocal( Date.now() - 30 * 864e5 );
	est[ hoje ] = est[ hoje ] || { a: 0, r: 0, v: 0 };
	est[ hoje ][ campo ] = ( est[ hoje ][ campo ] || 0 ) + 1;
	Object.keys( est ).forEach( function ( d ) {
		if ( d < limite ) {
			delete est[ d ];
		}
	} );
	try {
		window.localStorage.setItem( CHAVE_ESTATISTICAS, JSON.stringify( est ) );
	} catch ( e ) {}
}

/**
 * Os últimos `n` dias (do mais antigo para hoje), com zeros onde não houve nada.
 * @return {Object[]} [ { dia, a, r, v } ]
 */
function ultimosDias( est, agora, n ) {
	var res = [],
		i, d;

	for ( i = n - 1; i >= 0; i-- ) {
		d = diaLocal( agora - i * 864e5 );
		res.push( $.extend( { dia: d, a: 0, r: 0, v: 0 }, est[ d ] ) );
	}
	return res;
}

atalaia.estatisticas = {
	ler: lerEstatisticas,
	contar: contarEstatistica,
	ultimosDias: ultimosDias
};

/** Hoje e os 7 dias: totais e um gráfico de barras miúdo das revertidas por dia */
function rodapeEstatisticas() {
	var dias = ultimosDias( lerEstatisticas(), Date.now(), 7 ),
		hoje = dias[ dias.length - 1 ],
		semana = dias.reduce( function ( s, d ) {
			return { r: s.r + d.r, v: s.v + d.v };
		}, { r: 0, v: 0 } ),
		maior = Math.max.apply( null, dias.map( function ( d ) {
			return d.r;
		} ).concat( 1 ) ),
		$barras = el( 'span', 'atalaia-rodape-barras' ).attr( 'aria-hidden', 'true' );

	dias.forEach( function ( d ) {
		el( 'span', 'atalaia-rodape-barra' ).css( 'height', Math.max( 1, Math.round( d.r / maior * 14 ) ) + 'px' ).appendTo( $barras );
	} );
	return el( 'span', 'atalaia-rodape-estatisticas' ).attr( 'title', [ atalaia.msg( 'interface-estatisticas-dica' ) ].concat( dias.map( function ( d ) {
		return atalaia.msg( 'interface-estatisticas-dia', d.dia.split( '-' ).reverse().join( '/' ), d.r, d.v, d.a );
	} ) ).join( '\n' ) ).append(
		document.createTextNode( atalaia.msg( 'interface-hoje' ) + ' ' ),
		el( 'b', 'atalaia-rodape-r', String( hoje.r ) ), document.createTextNode( ' · ' ),
		el( 'b', 'atalaia-rodape-v', String( hoje.v ) ),
		el( 'span', 'atalaia-sep', '|' ),
		document.createTextNode( atalaia.msg( 'interface-semana' ) + ' ' ),
		el( 'b', 'atalaia-rodape-r', String( semana.r ) ), document.createTextNode( ' · ' ),
		el( 'b', 'atalaia-rodape-v', String( semana.v ) ),
		$barras
	);
}

/** Rodapé: totais da sessão, de hoje e dos 7 dias, e a hora da última consulta */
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
		el( 'span', '' ).append( el( 'b', '', String( c.puladas ) ), document.createTextNode( ' ' + atalaia.msg( 'interface-puladas' ) ) ),
		cfg().estatisticas ? rodapeEstatisticas() : null,
		el( 'span', 'atalaia-rodape-direita', this.ultimoErro ? this.ultimoErro :
			seg === null ? atalaia.msg( 'interface-consultando' ) : atalaia.msg( 'interface-atualizado', seg ) )
			.toggleClass( 'atalaia-erro', !!this.ultimoErro )
	);
};

/* ---------------- Chegada de edições ---------------- */

/** Pontua uma edição com o que já se sabe do usuário (nível de aviso e perfil) */
function pontuarItem( it ) {
	var c = cfg(),
		p = atalaia.fila.pontuar( it, it.info, c.pontuacao, ( atalaia.niveis[ it.usuario ] || {} ).nivel || 0,
			c.fila.novato, atalaia.perfis[ it.usuario ] );

	it.pontos = p.pontos;
	it.motivos = p.motivos;
	it.detalhes = p.detalhes;
	return it;
}

/** Pontua de novo as edições de um usuário (depois de carregar o perfil ou o nível de aviso dele) */
App.prototype.repontuar = function ( usuario ) {
	this.cadaFila( function ( fq ) {
		var mudou = false;

		fq.fila.itens.forEach( function ( it ) {
			if ( it.usuario === usuario ) {
				pontuarItem( it );
				mudou = true;
			}
		} );
		if ( mudou ) {
			fq.fila.ordenar();
		}
	} );
	if ( this.atual && this.atual.usuario === usuario ) {
		pontuarItem( this.atual );
		this.renderCabecalho( this.atual );
	}
	this.renderLista();
};

App.prototype.chegaram = function ( fq, itens ) {
	var self = this,
		c = cfg(),
		eu = mw.config.get( 'wgUserName' ),
		aceitos = [],
		pendentes = 0;

	itens.forEach( function ( it ) {
		var filtrado;

		// Outra pessoa editou a página aberta: a edição em análise deixou de ser a atual
		if ( self.atual && it.pagina === self.atual.pagina && it.revid > self.atual.revid && it.usuario !== self.atual.usuario ) {
			self.atual.desatualizado = it.usuario;
			self.status( self.atual, 'aviso', atalaia.msg( 'interface-desatualizado', it.usuario ) );
		}
		if ( !atalaia.fila.passa( it, it.info, fq.def, { eu: eu, listaBranca: c.listaBranca } ) ) {
			return;
		}
		pontuarItem( it );
		// Filtros de edições: os que dependem do texto da edição esperam o diff, e a
		// edição só entra na fila depois (para não aparecer e sumir, se for ocultada)
		filtrado = atalaia.filtros.verificar( it );
		if ( filtrado.pendentes.length ) {
			pendentes++;
			atalaia.filtros.completar( it, filtrado ).then( function () {
				// A edição entra assim que o texto chega; abrir a próxima, só com o lote inteiro
				// (para abrir a mais suspeita, não a primeira que chegou)
				pendentes--;
				self.entrar( fq, [ it ], pendentes === 0 );
			} );
		} else {
			aceitos.push( it );
		}
	} );
	this.entrar( fq, aceitos, pendentes === 0 );
};

/**
 * Põe na fila as edições que passaram nos filtros, com os alertas (som, notificação).
 * @param {boolean} abrir Sem edição aberta, abrir a primeira da fila
 */
App.prototype.entrar = function ( fq, itens, abrir ) {
	var c = cfg(),
		ativa = fq === this.filaAtual(),
		alerta = null,
		aceitos = itens.filter( function ( it ) {
			return !it.ocultado;
		} );

	aceitos.forEach( function ( it ) {
		// Marcada como recém-chegada: a lista a destaca por alguns segundos
		it.chegou = Date.now();
		atalaia.filtros.contar( it );
		if ( c.fila.alerta > 0 && it.pontos >= c.fila.alerta && ( !alerta || it.pontos > alerta.pontos ) ) {
			alerta = it;
		}
	} );
	itens.forEach( function ( it ) {
		if ( it.ocultado ) {
			atalaia.filtros.contar( it );
		}
	} );
	if ( this.parado ) {
		return;
	}
	atalaia.filtros.alertar( aceitos );
	fq.fila.adicionar( aceitos );
	this.renderAbas();
	if ( !ativa ) {
		if ( alerta && document.hidden ) {
			atalaia.notificarSistema( atalaia.msg( 'interface-alerta-titulo', alerta.pontos ),
				atalaia.msg( 'interface-alerta-texto', alerta.pagina, alerta.usuario ) );
		}
		return;
	}
	this.renderLista();
	this.estado();
	if ( alerta && document.hidden ) {
		atalaia.notificarSistema( atalaia.msg( 'interface-alerta-titulo', alerta.pontos ),
			atalaia.msg( 'interface-alerta-texto', alerta.pagina, alerta.usuario ) );
	}
	if ( abrir && !this.atual && this.fila.tamanho() && !this.consulta.pausada ) {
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
	if ( it.cor ) {
		$li.addClass( 'atalaia-destaque atalaia-destaque-' + it.cor );
	}
	if ( it.fixado ) {
		$li.addClass( 'atalaia-entrada-fixada' );
		el( 'span', 'atalaia-entrada-fixar' ).attr( 'title', atalaia.msg( 'filtros-fixada' ) ).append( atalaia.icone( 'fixar' ) ).prependTo( $titulo );
	}
	( it.filtros || [] ).forEach( function ( f ) {
		pilulaFiltro( f ).appendTo( $titulo );
	} );
	if ( !atual && it.chegou && Date.now() - it.chegou < CHEGADA ) {
		$li.addClass( 'atalaia-entrada-chegou' );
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

/** Por quanto tempo (ms) uma edição recém-chegada fica destacada na lista */
var CHEGADA = 6000;

App.prototype.renderLista = function () {
	var self = this,
		rolagem = this.$lista.scrollTop();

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
	// Quem rolou a lista para baixo não é puxado de volta ao topo a cada consulta
	this.$lista.scrollTop( rolagem );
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
	contarEstatistica( 'a' );
	// Aberta agora, da fila: se outra pessoa já editou a página, é pulada
	item.fresca = true;
	this.mostrar( item );
	this.estado();
};

/**
 * Confere a edição contra o histórico atual da página (uma vez por edição) e a
 * compacta: o diff passa a cobrir todas as edições seguidas do usuário. Resolve
 * sempre (sem rede, a edição fica como veio da fila).
 */
App.prototype.preparar = function ( item ) {
	if ( !item.pronto ) {
		item.pronto = atalaia.operacoes.historicoPagina( item.pagina ).then( function ( h ) {
			var r = atalaia.fila.conferir( item, h.revs );

			item.historicoPagina = h;
			if ( r.estado === 'atual' ) {
				$.extend( item, r.item );
				item.superada = false;
			} else {
				item.superada = r.estado === 'apagada' ? '' : r.por;
				item.apagada = r.estado === 'apagada';
			}
			return item;
		}, function () {
			return $.Deferred().resolve( item ).promise();
		} );
	}
	return item.pronto;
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
	var pausar = !this.consulta.pausada;

	this.cadaFila( function ( fq ) {
		fq.consulta.pausar( pausar );
	} );
	this.estado();
};

App.prototype.ignorar = function ( usuario ) {
	var lista = atalaia.listaUsuarios( cfg().listaBranca.concat( [ usuario ] ) ),
		n = 0;

	this.cadaFila( function ( fq ) {
		n += fq.fila.removerUsuario( usuario );
	} );
	this.renderAbas();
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
		this.atualizarBlocos();
		mw.hook( 'atalaia.item' ).fire( null, this );
		return;
	}
	this.renderCabecalho( item );
	this.renderBarra();
	if ( item.ultimoStatus ) {
		this.status( item, item.ultimoStatus[ 0 ], item.ultimoStatus[ 1 ] );
	}
	this.$diff.empty().append( el( 'p', 'atalaia-carregando', atalaia.msg( 'interface-conferindo' ) ) );
	this.atualizarBlocos();
	// Confere (e compacta) antes do diff: o diff mostrado é o das edições atuais do usuário
	this.preparar( item ).then( function () {
		var fresca = item.fresca;

		item.fresca = false;
		if ( self.atual !== item ) {
			return;
		}
		if ( item.superada !== false && item.superada !== undefined && fresca ) {
			self.contas.puladas++;
			if ( cfg().fila.pularSuperadas ) {
				atalaia.avisar( item.apagada ? atalaia.msg( 'interface-pulada-apagada', item.pagina ) :
					atalaia.msg( 'interface-pulada', item.pagina, item.superada ) );
				self.rodape();
				self.proxima();
				return;
			}
			self.status( item, 'aviso', item.apagada ? atalaia.msg( 'interface-pagina-apagada' ) :
				atalaia.msg( 'interface-desatualizado', item.superada ) );
		}
		self.renderCabecalho( item );
		self.renderLista();
		self.renderBarra();
		self.carregarDiff( item );
		self.atualizarBlocos();
	} );
	// Nível de aviso e perfil do usuário (para a ficha, os blocos e a pontuação das próximas)
	atalaia.operacoes.discussao( item.usuario ).then( function () {
		self.repontuar( item.usuario );
	} );
	atalaia.operacoes.perfil( item.usuario ).then( function () {
		self.repontuar( item.usuario );
		if ( self.atual === item ) {
			self.atualizarBlocos();
		}
	} );
	// Pré-carrega as próximas: conferência e diff
	this.fila.itens.slice( 0, 2 ).forEach( function ( it ) {
		self.preparar( it ).then( function () {
			if ( it.superada === false ) {
				self.diff( it );
			}
		} );
	} );
	mw.hook( 'atalaia.item' ).fire( item, this );
};

/** Avisa os blocos da direita (se houver) que a edição em análise mudou ou ganhou dados */
App.prototype.atualizarBlocos = function () {
	if ( this.$blocos && atalaia.blocos ) {
		atalaia.blocos.atualizar( this );
	}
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
	return atalaia.fila.diff( item, cfg().diff.estilo === 'unificado' );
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

/** Pílula com o nome de um filtro de edições que casou, na cor dele */
function pilulaFiltro( f ) {
	return el( 'span', 'atalaia-pilula atalaia-pilula-filtro' + ( f.cor ? ' atalaia-pilula-filtro-' + f.cor : '' ), f.nome )
		.attr( 'title', atalaia.msg( 'filtros-casou', f.nome ) );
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
		( item.filtros || [] ).map( pilulaFiltro ),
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

/** A barra do Ronda pode ser montada aqui (tela cheia, Ronda 0.16.0 ou mais novo) */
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
				self.executar( a, $( this ) );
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

App.prototype.executar = function ( acao, $botao ) {
	var item = this.atual;

	if ( !item && acao.id !== 'proxima' && acao.id !== 'pausar' ) {
		return;
	}
	if ( item && acao.disponivel && !acao.disponivel( item ) ) {
		return;
	}
	try {
		acao.executar( item, this, $botao && $botao.length ? $botao : this.$barra.find( '.atalaia-botao-' + acao.id ).first() );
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
	this.contar( item, acao );
	if ( cfg().revert.proxima && item === this.atual ) {
		this.proxima();
	}
};

/** Conta uma ação na sessão e nas estatísticas, sem sair da edição (ex.: feita pelo Ronda) */
App.prototype.contar = function ( item, acao ) {
	if ( /^reverter/.test( acao ) && !/^reverter/.test( item.tratado || '' ) ) {
		this.contas.revertidas++;
		contarEstatistica( 'r' );
	}
	if ( acao === 'avisar' || acao === 'reverter-avisar' ) {
		this.contas.avisos++;
		contarEstatistica( 'v' );
	}
	item.tratado = acao;
	this.rodape();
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
		if ( $( '.ui-dialog:visible, .atalaia-menu' ).length ) {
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
		[ 'fila.novato', 'pref-novato', 'numero' ],
		[ 'fila.pularSuperadas', 'pref-pular-superadas', 'check' ],
		[ 'fila.alerta', 'pref-alerta', 'numero' ],
		{ secao: 'interface-secao-acoes' },
		[ 'revert.proxima', 'pref-proxima', 'check' ],
		[ 'revert.patrol', 'pref-patrulhar', 'check' ],
		[ 'avisos.aposVandalismo', 'pref-apos-vandalismo', 'select', [ [ 'automatico', 'pref-apos-automatico' ],
			[ 'perguntar', 'pref-apos-perguntar' ], [ 'nunca', 'pref-apos-nunca' ] ] ],
		[ 'avisos.janela', 'pref-janela', 'numero' ],
		[ 'avisos.boasVindas', 'pref-boas-vindas-aviso', 'check' ],
		[ 'avisos.sugerirBloqueio', 'pref-sugerir-bloqueio', 'check' ],
		[ 'avisos.marca', 'pref-marca', 'check' ],
		[ 'avisos.confirmar', 'pref-confirmar', 'check' ],
		[ 'aprovar.agradecer', 'pref-aprovar-agradecer', 'check' ],
		[ 'aprovar.boasVindas', 'pref-aprovar-boas-vindas', 'check' ],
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

	if ( !( atalaia.demo && atalaia.demo.ativo ) ) {
		$form.append( el( 'p', 'atalaia-dica' ).append(
			$( '<a></a>' ).attr( 'href', mw.util.getUrl( atalaia.paginaApp(), { atalaiademo: 1 } ) ).text( atalaia.msg( 'interface-demo-abrir' ) ),
			document.createTextNode( ' ' + atalaia.msg( 'interface-demo-abrir-dica' ) ) ) );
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

	this.cadaFila( function ( fq ) {
		fq.def.novato = c.fila.novato;
		fq.fila.opts.maximo = c.fila.maximo;
		fq.fila.itens = fq.fila.itens.filter( function ( it ) {
			return atalaia.fila.passa( it, it.info, fq.def, { eu: eu, listaBranca: c.listaBranca } ) &&
				( it.pontos >= ( fq.def.minimo || 0 ) || ( it.filtros && it.filtros.length ) );
		} );
		fq.fila.ordenar();
	} );
	this.renderAbas();
	this.renderLista();
	this.renderBarra();
	this.estado();
};

/* ---------------- Editor de filas ---------------- */

/** Grava as definições das filas (na ordem das abas) */
App.prototype.salvarFilas = function () {
	var self = this,
		defs = this.ordemFilas.map( function ( id ) {
			var d = $.extend( {}, self.filas[ id ].def );

			delete d.novato;
			return d;
		} );

	return atalaia.salvarPreferencias( { filas: defs, filaAtiva: this.ativa } );
};

/** Campos do editor: [ chave, mensagem, tipo, opções ] ou { secao } */
function camposFila() {
	return [
		{ secao: 'fila-ed-secao-fonte' },
		[ 'nome', 'fila-ed-nome', 'texto' ],
		[ 'fonte', 'fila-ed-fonte', 'select', [ [ 'recentes', 'fila-ed-fonte-recentes' ], [ 'novas', 'fila-ed-fonte-novas' ], [ 'vigiadas', 'fila-ed-fonte-vigiadas' ] ] ],
		[ 'dominios', 'pref-dominios', 'dominios' ],
		[ 'naoPatrulhadas', 'pref-nao-patrulhadas', 'check' ],
		[ 'excluirAutopatrulhadas', 'fila-ed-excluir-autopatrulhadas', 'check' ],
		[ 'novas', 'pref-novas', 'check' ],
		[ 'robos', 'pref-robos', 'check' ],
		[ 'proprias', 'pref-proprias', 'check' ],
		{ secao: 'fila-ed-secao-quem' },
		[ 'usuarios', 'pref-usuarios', 'select', [ [ 'todos', 'pref-usuarios-todos' ], [ 'novatos', 'pref-usuarios-novatos' ] ] ],
		[ 'gruposIncluir', 'fila-ed-grupos-incluir', 'grupos' ],
		[ 'gruposExcluir', 'fila-ed-grupos-excluir', 'grupos' ],
		[ 'edicoesMin', 'fila-ed-edicoes-min', 'numero?' ],
		[ 'edicoesMax', 'fila-ed-edicoes-max', 'numero?' ],
		[ 'idadeMax', 'fila-ed-idade-max', 'numero?' ],
		{ secao: 'fila-ed-secao-oque' },
		[ 'oresMin', 'fila-ed-ores-min', 'numero?' ],
		[ 'deltaMin', 'fila-ed-delta-min', 'numero?' ],
		[ 'deltaMax', 'fila-ed-delta-max', 'numero?' ],
		[ 'etiquetasIncluir', 'fila-ed-etiquetas-incluir', 'lista-texto' ],
		[ 'etiquetasExcluir', 'fila-ed-etiquetas-excluir', 'lista-texto' ],
		[ 'tituloIncluir', 'fila-ed-titulo-incluir', 'texto' ],
		[ 'tituloExcluir', 'fila-ed-titulo-excluir', 'texto' ],
		{ secao: 'fila-ed-secao-ordem' },
		[ 'minimo', 'pref-minimo', 'numero?' ],
		[ 'ordem', 'interface-ordem', 'select', [ [ 'pontuacao', 'interface-ordem-pontuacao' ], [ 'tempo', 'interface-ordem-tempo' ] ] ]
	];
}

/**
 * Cria ou edita uma fila: fonte, domínios, quem (tipo de conta, grupos incluídos ou
 * excluídos, edições, idade da conta) e o quê (ORES, bytes, etiquetas, títulos).
 * @param {string|null} id null = fila nova
 */
App.prototype.editarFila = function ( id ) {
	var self = this,
		nova = !id,
		def = nova ? defFila( { id: 'f' + Date.now().toString( 36 ), nome: atalaia.msg( 'fila-ed-nome-nova' ) } ) : this.filas[ id ].def,
		lidos = [],
		$form = el( 'div', 'atalaia-preferencias atalaia-editor-fila' ),
		$lista = $( '<datalist></datalist>' ).attr( 'id', 'atalaia-grupos-sugeridos' ).append(
			atalaia.catalogo.gruposSugeridos.map( function ( g ) {
				return $( '<option></option>' ).val( g );
			} ) ),
		botoes, $dlg;

	$form.append( $lista );
	camposFila().forEach( function ( c ) {
		var v = def[ c[ 0 ] ],
			$c, ler;

		if ( c.secao ) {
			el( 'h3', 'atalaia-secao', atalaia.msg( c.secao ) ).appendTo( $form );
			return;
		}
		switch ( c[ 2 ] ) {
			case 'check':
				$c = $( '<input type="checkbox">' ).prop( 'checked', !!v );
				ler = function () {
					return $c.prop( 'checked' );
				};
				$( '<label class="atalaia-check"></label>' ).append( $c, document.createTextNode( ' ' + atalaia.msg( c[ 1 ] ) ) ).appendTo( $form );
				break;
			case 'select':
				$c = $( '<select class="atalaia-campo"></select>' ).append( c[ 3 ].map( function ( o ) {
					return $( '<option></option>' ).val( o[ 0 ] ).text( atalaia.msg( o[ 1 ] ) );
				} ) ).val( v );
				ler = function () {
					return $c.val();
				};
				break;
			case 'numero?':
				$c = $( '<input type="number" class="atalaia-campo atalaia-numero">' ).val( typeof v === 'number' ? v : '' );
				ler = function () {
					var t = $c.val().trim();

					return t === '' || isNaN( Number( t ) ) ? null : Number( t );
				};
				break;
			case 'dominios':
				$c = $( '<input type="text" class="atalaia-campo">' ).val( [].concat( v || [] ).join( '|' ) );
				ler = function () {
					return $c.val().split( /[|,\s]+/ ).filter( function ( x ) {
						return /^-?\d+$/.test( x );
					} ).map( Number );
				};
				break;
			case 'grupos':
			case 'lista-texto':
				$c = $( '<input type="text" class="atalaia-campo">' ).val( [].concat( v || [] ).join( ', ' ) );
				if ( c[ 2 ] === 'grupos' ) {
					$c.attr( 'list', 'atalaia-grupos-sugeridos' );
				}
				ler = function () {
					return $c.val().split( /[,|\n]/ ).map( function ( x ) {
						return x.trim();
					} ).filter( Boolean );
				};
				break;
			default:
				$c = $( '<input type="text" class="atalaia-campo">' ).val( v || '' );
				ler = function () {
					return $c.val().trim();
				};
		}
		$c.attr( 'data-campo', c[ 0 ] );
		lidos.push( [ c[ 0 ], ler ] );
		if ( c[ 2 ] !== 'check' ) {
			$( '<label class="atalaia-linha"></label>' ).append( $( '<span></span>' ).text( atalaia.msg( c[ 1 ] ) ), $c ).appendTo( $form );
		}
	} );

	function salvar() {
		var novaDef = { id: def.id };

		lidos.forEach( function ( l ) {
			var v = l[ 1 ]();

			if ( v !== null && v !== '' && !( Array.isArray( v ) && !v.length && l[ 0 ] !== 'dominios' ) ) {
				novaDef[ l[ 0 ] ] = v;
			}
		} );
		novaDef.nome = novaDef.nome || atalaia.msg( 'fila-ed-nome-nova' );
		atalaia.fechar( $dlg );
		if ( nova ) {
			self.ordemFilas.push( def.id );
		}
		self.criarFila( novaDef ).consulta.iniciar();
		if ( nova || id === self.ativa ) {
			self.ativa = def.id;
			self.fila = self.filas[ def.id ].fila;
			self.consulta = self.filas[ def.id ].consulta;
			self.$ordem.val( self.filas[ def.id ].def.ordem );
		}
		self.salvarFilas();
		self.renderAbas();
		self.renderLista();
		self.estado();
	}

	botoes = [ { text: atalaia.msg( 'core-salvar' ), 'class': 'ui-priority-primary ui-button-blue', click: salvar } ];
	if ( !nova && this.ordemFilas.length > 1 ) {
		botoes.push( { text: atalaia.msg( 'fila-ed-excluir' ), 'class': 'ui-button-red', click: function () {
			atalaia.fechar( $dlg );
			self.filas[ id ].consulta.parar();
			delete self.filas[ id ];
			self.ordemFilas = self.ordemFilas.filter( function ( x ) {
				return x !== id;
			} );
			if ( self.ativa === id ) {
				self.ativa = self.ordemFilas[ 0 ];
				self.fila = self.filas[ self.ativa ].fila;
				self.consulta = self.filas[ self.ativa ].consulta;
			}
			self.salvarFilas();
			self.renderAbas();
			self.renderLista();
			self.estado();
		} } );
	}
	botoes.push( { text: atalaia.msg( 'core-cancelar' ), click: function () {
		atalaia.fechar( $dlg );
	} } );

	$dlg = atalaia.dialogo( {
		title: atalaia.msg( nova ? 'fila-ed-titulo-nova' : 'fila-ed-titulo', def.nome || id ),
		width: 560,
		content: [ el( 'p', 'atalaia-dica', atalaia.msg( 'fila-ed-dica' ) ), $form ],
		buttons: botoes
	} );
	return $dlg;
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
