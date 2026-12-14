/**
 * Atalaia — núcleo
 *
 * Patrulha de mudanças recentes em tempo real, no estilo do Huggle e do RTRC, para
 * a Wikipédia em português. Funciona sozinho; com o Ronda instalado, as duas
 * ferramentas se integram (veja Atalaia-ronda.js).
 *
 * Aqui ficam: versão, configuração e preferências (opção de usuário
 * userjs-atalaia), mensagens de interface, API (sufixo do resumo, etiqueta,
 * simulação), direitos, ícones, a página da tela cheia e a inicialização.
 *
 * Interface: o mesmo princípio do Ronda — só o jQuery UI 1.9.2 que vem com o
 * MediaWiki (dialog, button, tooltip), controles nativos do HTML e classes nativas.
 * Os ícones são os do Codex, copiados como SVG em Atalaia-icones.js.
 *
 * Definição do gadget (MediaWiki:Gadgets-definition), nesta ordem:
 * * Atalaia[ResourceLoader|dependencies=jquery.ui,mediawiki.api,mediawiki.util,mediawiki.user,mediawiki.storage,mediawiki.notification,mediawiki.diff.styles]|Atalaia-mensagens.js|Atalaia-core.js|Atalaia-icones.js|Atalaia-catalogo.js|Atalaia-fila.js|Atalaia-filtros.js|Atalaia-acoes.js|Atalaia-interface.js|Atalaia-blocos.js|Atalaia-demo.js|Atalaia-ronda.js|Atalaia.css
 */
/* global mw, $ */
( function () {
'use strict';

var api = new mw.Api( { parameters: { formatversion: 2 } } ),
	atalaia = window.atalaia = {
		version: '0.1.9',
		api: api,
		acoes: [],
		rights: [],
		iniciado: false,
		config: {
			// Etiqueta de alteração; precisa existir em Especial:Etiquetas. null = sem etiqueta.
			tag: null,
			// Acrescentado ao fim de todo resumo de edição; fixo, não vem das preferências
			summarySuffix: ' (via [[Usuário:Hyperxzy/Atalaia|Atalaia]] #Atalaia)',
			// Simulação: as leituras vão para a API, nenhuma escrita é enviada
			dryRun: false,
			// Demonstração: uma wiki de mentira, sem rede (também com ?atalaiademo=1)
			demo: false,
			// A tela cheia fica em Especial:Página em branco/<pagina>
			pagina: 'Atalaia',
			// Vigilância das páginas editadas pelo Atalaia
			watchlist: 'nochange',
			// Opções gerais das filas
			fila: {
				intervalo: 15,          // segundos entre as consultas (filas em segundo plano: 4×)
				ordem: 'tempo',         // ordem padrão das filas sem uma: 'tempo' (as novas no topo) ou 'pontuacao'
				limite: 100,            // edições pedidas por consulta (rclimit)
				novato: 50,             // contas com até este número de edições contam como novatas
				maximo: 300,            // tamanho máximo de cada fila; as de menor pontuação saem
				alerta: 0,              // pontuação que dispara notificação do sistema; 0 = nunca
				pularSuperadas: true    // ao abrir, pular edições que outra pessoa já editou depois
			},
			/*
			 * Filas (abas). Cada uma: id, nome, fonte ('recentes' | 'novas' | 'vigiadas'),
			 * dominios, usuarios ('todos' | 'novatos'; a pt.wikipedia não tem mais edições de IPs
			 * e as contas temporárias não editam páginas),
			 * naoPatrulhadas, excluirAutopatrulhadas, novas, robos, proprias, minimo, ordem
			 * ('pontuacao' | 'tempo') e os filtros finos: gruposIncluir, gruposExcluir,
			 * edicoesMin, edicoesMax, idadeMax (dias), oresMin (%), deltaMin, deltaMax,
			 * etiquetasIncluir, etiquetasExcluir, tituloIncluir, tituloExcluir (expressões regulares)
			 */
			filas: [
				{ id: 'recentes', nome: 'Mudanças recentes', fonte: 'recentes', dominios: [ 0 ], usuarios: 'todos',
					naoPatrulhadas: true, novas: true },
				{ id: 'novatos', nome: 'Novatos', fonte: 'recentes', dominios: [ 0 ], usuarios: 'novatos',
					naoPatrulhadas: true, novas: true },
				{ id: 'novas', nome: 'Páginas novas', fonte: 'novas', dominios: [ 0 ], usuarios: 'todos',
					naoPatrulhadas: true, ordem: 'tempo' },
				{ id: 'vigiadas', nome: 'Páginas vigiadas', fonte: 'vigiadas', dominios: [], usuarios: 'todos',
					novas: true, ordem: 'tempo' }
			],
			filaAtiva: 'recentes',
			// Pesos da pontuação de cada edição (veja Atalaia-fila.js)
			pontuacao: {
				dano: 60,               // × probabilidade de dano (ORES damaging)
				maFe: 30,               // × probabilidade de má-fé (1 − ORES goodfaith)
				anonimo: 15,            // IP
				temporario: 15,         // conta temporária
				novato: 10,             // conta com poucas edições
				// Contas de confiança: vale só o grupo que desconta mais
				grupos: {
					extendedconfirmed: -10,
					autoreviewer: -25,
					rollbacker: -30,
					eliminator: -30,
					sysop: -40,
					bureaucrat: -40
				},
				aviso: 15,              // por nível de aviso já recebido
				remocao: 15,            // remoção de mais de 500 bytes
				nova: 5,                // criação de página
				// Do histórico do usuário (bloco Usuário, carregado ao abrir uma edição dele)
				bloqueado: 40,          // bloqueado agora (bloqueio parcial, por exemplo)
				// Por bloqueio anterior, conforme a idade (até 3, os que valem mais): com menos de
				// `dias` dias, soma `pontos`. Mais antigos que a última faixa (1 ano) não somam.
				// O bloqueio em vigor não entra aqui (vale o "bloqueado" acima)
				bloqueioMinimo: 60,     // minutos: bloqueios mais curtos (ou desfeitos antes disso) não contam
				bloqueiosAnteriores: [
					{ dias: 7, pontos: 40 },
					{ dias: 30, pontos: 25 },
					{ dias: 90, pontos: 15 },
					{ dias: 365, pontos: 10 }
				],
				revertidas: 40,         // × fração das últimas 50 edições que foram revertidas (a partir de 20%)
				filtro: 3,              // por registro no filtro de abusos nos últimos 30 dias (até 5)
				global: 40,             // conta travada globalmente ou bloqueio global
				outraWiki: 10,          // por wiki em que a conta está bloqueada (até 3)
				etiquetas: {
					'mw-blank': 40,
					'mw-replace': 25,
					'mw-removed-redirect': 10,
					'mw-changed-redirect-target': 5,
					'mw-rollback': -40,
					'mw-undo': -25,
					'mw-manual-revert': -20
				}
			},
			revert: {
				// Os mesmos resumos do Ronda. $1 = autor da versão restaurada, $2 = usuário revertido,
				// $3 = número da versão, $4 = motivo
				summary: 'Desfeita(s) uma ou mais edições de [[Special:Contribs/$2|$2]]',
				agfSummary: 'Revertidas edições de boa-fé de [[Special:Contribs/$2|$2]]: $4',
				// "Reverter e avisar" com um aviso escolhido; $4 = o aviso (ex.: "testes de edição")
				warnSummary: 'Revertidas edições de [[Special:Contribs/$2|$2]] ($4)',
				vandalSummary: 'Revertidas edições de [[Special:Contribs/$2|$2]] identificadas como vandalismo',
				patrol: true,           // marcar como patrulhada ao reverter
				proxima: true,          // ir para a próxima edição depois de agir
				// Confirmar antes de reverter contas destes grupos; para quem é administrador,
				// vale confirmarGruposAdmin (só outros administradores). [] = nunca confirmar
				confirmarGrupos: [ 'autoreviewer', 'rollbacker', 'sysop' ],
				confirmarGruposAdmin: [ 'sysop' ]
			},
			// Sugerir proteção quando a página teve ao menos `reversoes` reversões nas últimas
			// `horas` (contando a sua). reversoes: 0 = nunca. Sem proteção, leva ao pedido;
			// para administradores, à proteção da página
			protecao: {
				reversoes: 3,
				horas: 24,
				pedidos: 'Wikipédia:Pedidos/Proteção'
			},
			estatisticas: true,         // totais de hoje e dos últimos 7 dias no rodapé (guardados no navegador)
			avisos: {
				janela: 30,             // dias considerados para sugerir o nível do próximo aviso
				marca: true,            // marca oculta <!-- ronda-aviso:… -->, a mesma do Ronda
				confirmar: true,        // confirmar aviso repetido em 24 h ou discussão editada há < 1 min
				// Depois de reverter vandalismo: 'automatico' (avisa no nível sugerido),
				// 'perguntar' (abre o diálogo) ou 'nunca'
				aposVandalismo: 'automatico',
				// Boas-vindas ({{subst:bv}}) junto do primeiro aviso, se a discussão ainda não existe (WP:AU)
				boasVindas: true,
				// Ao avisar quem já tem o terceiro aviso: sugerir bloqueio (ou notificação)
				sugerirBloqueio: true,
				vandalismPage: 'Wikipédia:Pedidos/Notificações de vandalismo'
			},
			// Barra de ações da tela: 'icones' (ícones do Atalaia, personalizáveis) ou
			// 'ronda' (a barra do Ronda, quando ele está instalado)
			// Boa edição (patrulha positiva): marcar como patrulhada e agradecer; e dar
			// boas-vindas a contas novas cuja discussão ainda não existe
			aprovar: {
				agradecer: true,
				boasVindas: false
			},
			// Blocos à direita da tela: [ { id, aberto, altura } ] na ordem; null = padrão do catálogo
			blocos: null,
			blocosLargura: 340,         // largura da coluna da direita
			blocosLarguraEsquerda: 300, // largura da coluna da esquerda
			barra: {
				modo: 'icones',
				rotulos: false,         // texto junto dos ícones
				itens: null             // [ { id, ativo } ] na ordem; null = padrão do catálogo
			},
			atalhos: {},                // { idDaAcao: 'tecla' } por cima dos padrões do catálogo
			diff: {
				estilo: 'lado'          // 'lado' (lado a lado) | 'unificado' (uma coluna)
			},
			ronda: {
				usar: true,             // integrar quando o Ronda estiver instalado
				avisar: true,           // usar o Avisar do Ronda no lugar do diálogo do Atalaia
				botao: true             // botão Atalaia na barra do Ronda, nas outras páginas
			},
			listaBranca: [],            // usuários cujas edições não entram na fila
			// Filtros de edições por expressões regulares (Atalaia-filtros.js): ocultar,
			// destacar, fixar no topo, som e notificação, para todas as filas
			filtros: {
				ativo: true,            // false = nenhum filtro vale (as páginas continuam lá)
				pagina: null,           // a sua lista; null = Usuário:<você>/Atalaia-filtros.json ($1 = você)
				paginas: [],            // listas de outras pessoas que você segue (só leitura)
				desligados: [],         // filtros desligados só para você ('Página#id')
				lista: [],              // filtros no common.js (mesmo formato da página)
				recarregar: 5,          // minutos entre as releituras das páginas; 0 = só ao abrir
				volume: 0.5             // volume dos sons, de 0 a 1
			}
		}
	};

/* ------------------------------------------------------------------ *
 * Mensagens de interface (Atalaia-mensagens.js, carregado antes do núcleo)
 * ------------------------------------------------------------------ */

atalaia.messages = $.extend( {}, window.atalaiaMessages || {}, ( window.atalaiaConfig && window.atalaiaConfig.messages ) || {} );

/**
 * Texto de interface pela chave, com $1, $2… e {{PLURAL:$n|singular|plural}}.
 * Chave inexistente: ⧼chave⧽ e um aviso no console, como no MediaWiki.
 */
atalaia.msg = function ( key ) {
	var args = [].slice.call( arguments, 1 ),
		text = Object.prototype.hasOwnProperty.call( atalaia.messages, key ) ? atalaia.messages[ key ] : null;

	if ( text === null ) {
		// eslint-disable-next-line no-console
		console.warn( '[Atalaia] mensagem inexistente: ' + key );
		return '⧼' + key + '⧽';
	}
	return String( text )
		.replace( /\{\{PLURAL:\$(\d+)\|([^|}]*)\|([^}]*)\}\}/g, function ( m, n, one, many ) {
			return Math.abs( Number( args[ n - 1 ] ) ) < 2 ? one : many;
		} )
		.replace( /\$(\d+)/g, function ( m, n ) {
			return args[ n - 1 ] === undefined ? m : String( args[ n - 1 ] );
		} );
};

/* ------------------------------------------------------------------ *
 * Preferências: opção de usuário userjs-atalaia (JSON), como no Ronda.
 * window.atalaiaConfig, no common.js, vale por cima.
 * ------------------------------------------------------------------ */

atalaia.OPCAO = 'userjs-atalaia';
// Campos que nunca vêm das preferências salvas
var FIXOS = [ 'summarySuffix', 'tag' ];

function simples( v ) {
	return v !== null && typeof v === 'object' && !Array.isArray( v );
}

/** Mescla em profundidade; listas e valores simples substituem (não se misturam) */
function mesclar( destino, origem ) {
	Object.keys( origem || {} ).forEach( function ( k ) {
		if ( simples( origem[ k ] ) && simples( destino[ k ] ) ) {
			mesclar( destino[ k ], origem[ k ] );
		} else if ( origem[ k ] !== undefined ) {
			destino[ k ] = Array.isArray( origem[ k ] ) ? origem[ k ].slice() : simples( origem[ k ] ) ? $.extend( true, {}, origem[ k ] ) : origem[ k ];
		}
	} );
	return destino;
}

function lerSalvas() {
	var texto = mw.user.options.get( atalaia.OPCAO ),
		v;

	try {
		v = texto ? JSON.parse( texto ) : {};
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.warn( '[Atalaia] preferências salvas ilegíveis; usando o padrão', e );
		v = {};
	}
	if ( !simples( v ) ) {
		v = {};
	}
	FIXOS.forEach( function ( k ) {
		delete v[ k ];
	} );
	return v;
}

atalaia.mesclar = mesclar;
atalaia.padrao = $.extend( true, {}, atalaia.config );
atalaia.salvas = lerSalvas();
mesclar( atalaia.config, atalaia.salvas );
mesclar( atalaia.config, window.atalaiaConfig || {} );

/** Valor num caminho com pontos ('fila.intervalo') */
atalaia.obter = function ( obj, caminho ) {
	return caminho.split( '.' ).reduce( function ( o, k ) {
		return o === undefined || o === null ? undefined : o[ k ];
	}, obj );
};

atalaia.definir = function ( obj, caminho, valor ) {
	var partes = caminho.split( '.' ),
		ultimo = partes.pop();

	partes.forEach( function ( k ) {
		if ( !simples( obj[ k ] ) ) {
			obj[ k ] = {};
		}
		obj = obj[ k ];
	} );
	obj[ ultimo ] = valor;
};

/**
 * Grava preferências na conta. Recebe { 'caminho.com.pontos': valor }; só o que
 * difere do padrão fica salvo. Vale também na simulação, como no Ronda.
 * @return {jQuery.Promise}
 */
atalaia.salvarPreferencias = function ( mudancas ) {
	var salvas = $.extend( true, {}, atalaia.salvas ),
		texto;

	Object.keys( mudancas ).forEach( function ( caminho ) {
		var valor = mudancas[ caminho ];

		atalaia.definir( atalaia.config, caminho, Array.isArray( valor ) ? valor.slice() : valor );
		if ( JSON.stringify( atalaia.obter( atalaia.padrao, caminho ) ) === JSON.stringify( valor ) ) {
			atalaia.definir( salvas, caminho, undefined );
		} else {
			atalaia.definir( salvas, caminho, valor );
		}
	} );
	texto = JSON.stringify( salvas );
	atalaia.salvas = JSON.parse( texto );
	if ( mw.user.options.set ) {
		mw.user.options.set( atalaia.OPCAO, texto );
	}
	return new mw.Api().saveOption( atalaia.OPCAO, texto );
};

/* ------------------------------------------------------------------ *
 * API
 * ------------------------------------------------------------------ */

/** Acrescenta o sufixo do resumo uma vez só */
atalaia.comSufixo = function ( texto ) {
	var sufixo = atalaia.config.summarySuffix;

	if ( !sufixo || !texto || texto.slice( -sufixo.length ) === sufixo ) {
		return texto;
	}
	return texto + sufixo;
};

/** Acrescenta a etiqueta e o sufixo configurados aos parâmetros de escrita */
atalaia.params = function ( params ) {
	if ( atalaia.config.tag ) {
		params.tags = atalaia.config.tag;
	}
	[ 'summary', 'reason' ].forEach( function ( k ) {
		if ( typeof params[ k ] === 'string' ) {
			params[ k ] = params[ k ].trim() ? atalaia.comSufixo( params[ k ] ) : ( atalaia.config.summarySuffix || '' ).trim();
		}
	} );
	return params;
};

atalaia.post = function ( params, token ) {
	return api.postWithToken( token || 'csrf', atalaia.params( params ) );
};

/**
 * Substituto para String#replace que insere o texto como está ($&, $1 e $$ no
 * texto do usuário não são interpretados).
 */
atalaia.literal = function ( valor ) {
	var texto = valor === null || valor === undefined ? '' : String( valor );

	return function () {
		return texto;
	};
};

/** Mensagem de erro legível a partir da rejeição do mw.Api */
atalaia.erro = function ( codigo, dados ) {
	if ( dados && typeof dados === 'object' && dados.error && dados.error.info ) {
		return dados.error.info;
	}
	if ( dados && typeof dados === 'object' && api.getErrorMessage ) {
		try {
			return api.getErrorMessage( dados ).text();
		} catch ( e ) {}
	}
	return String( codigo || atalaia.msg( 'core-erro-desconhecido' ) );
};

/*
 * Simulação (window.atalaiaConfig = { dryRun: true } ou nas preferências):
 * nenhuma escrita é enviada; os parâmetros aparecem no console.
 */
if ( atalaia.config.dryRun ) {
	api.postWithToken = function ( tipo, params ) {
		var p = $.extend( {}, params );

		// eslint-disable-next-line no-console
		console.log( '[Atalaia] SIMULAÇÃO — ' + p.action + ( p.title ? ' em "' + p.title + '"' : '' ), p );
		mw.notify( atalaia.msg( 'core-simulacao-nada-salvo', p.action, p.title ? ' — ' + p.title : '' ),
			{ title: atalaia.msg( 'core-nome' ), type: 'warn' } );
		return $.Deferred().resolve( {
			edit: { result: 'Success', newrevid: 0 },
			rollback: {},
			patrol: {},
			result: { success: 1 }
		} ).promise();
	};
}

/* ------------------------------------------------------------------ *
 * Direitos, usuários e páginas
 * ------------------------------------------------------------------ */

atalaia.can = function ( direito ) {
	return atalaia.rights.indexOf( direito ) !== -1;
};

/** Conta temporária (nomes como ~2026-12345-6) */
atalaia.ehTemporario = function ( nome ) {
	if ( mw.util.isTemporaryUser ) {
		return mw.util.isTemporaryUser( nome );
	}
	return /^~\d{4}-/.test( String( nome || '' ) );
};

atalaia.ehIP = function ( nome ) {
	return !!nome && mw.util.isIPAddress( nome, true );
};

atalaia.discussao = function ( usuario ) {
	return ( mw.config.get( 'wgFormattedNamespaces' ) || {} )[ 3 ] + ':' + usuario;
};

/** Título da tela cheia: Especial:Página em branco/Atalaia */
atalaia.paginaApp = function () {
	return 'Special:BlankPage/' + atalaia.config.pagina;
};

atalaia.ehPaginaApp = function () {
	var titulo = String( mw.config.get( 'wgTitle' ) || '' ),
		sufixo = '/' + atalaia.config.pagina;

	return mw.config.get( 'wgCanonicalSpecialPageName' ) === 'Blankpage' &&
		titulo.slice( -sufixo.length ) === sufixo;
};

/** Lista de usuários (ou um texto, um por linha ou separado por vírgulas) normalizada */
atalaia.listaUsuarios = function ( valor ) {
	var lista = Array.isArray( valor ) ? valor : String( valor || '' ).split( /[\n,]/ );

	return lista.map( function ( u ) {
		u = String( u ).replace( /_/g, ' ' ).trim();
		return u.charAt( 0 ).toUpperCase() + u.slice( 1 );
	} ).filter( function ( u, i, todos ) {
		return u && todos.indexOf( u ) === i;
	} );
};

/* ------------------------------------------------------------------ *
 * Ícones (Atalaia-icones.js) e pequenos componentes
 * ------------------------------------------------------------------ */

/** Ícone do Codex como elemento; nome desconhecido = genérico */
atalaia.icone = function ( nome ) {
	var caminho = ( atalaia.icones || {} )[ nome ] || ( atalaia.icones || {} ).ronda || '';

	return $( '<span class="atalaia-icone" aria-hidden="true"></span>' )
		.html( '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="20" height="20">' + caminho + '</svg>' );
};

/** Torna um elemento clicável por teclado também (Enter e Espaço) */
atalaia.pressionavel = function ( $el, fn ) {
	return $el.attr( { role: 'button', tabindex: 0 } ).on( 'click', fn ).on( 'keydown', function ( e ) {
		if ( e.key === 'Enter' || e.key === ' ' ) {
			e.preventDefault();
			e.stopPropagation();
			fn( e );
		}
	} );
};

/** Diálogo modal (jQuery UI), como o ronda.ui.dialog */
atalaia.dialogo = function ( opts ) {
	var id = ++dialogos,
		largura = opts.width || 520,
		estreito = $( window ).width() < largura + 32,
		$dlg = $( '<div class="atalaia-form"></div>' ).append( opts.content );

	$dlg.dialog( {
		open: function () {
			// O fundo escurecido (overlay) do diálogo recebe as cores do Codex
			$( '.ui-widget-overlay' ).last().addClass( 'atalaia-dialogo-fundo' );
			ajustarDialogo( $dlg );
		},
		title: opts.title,
		dialogClass: 'atalaia-dialogo' + ( estreito ? ' atalaia-dialogo-estreito' : '' ),
		modal: true,
		width: estreito ? $( window ).width() - 16 : largura,
		maxHeight: Math.round( $( window ).height() * 0.88 ),
		buttons: opts.buttons || [ {
			text: atalaia.msg( 'core-fechar' ),
			click: function () {
				$( this ).dialog( 'close' );
			}
		} ],
		close: function () {
			$( window ).off( 'resize.atalaiaDlg' + id );
			if ( opts.close ) {
				opts.close();
			}
			$dlg.dialog( 'destroy' ).remove();
		}
	} );
	// Com zoom ou janela pequena, o diálogo segue cabendo: o conteúdo rola
	$( window ).on( 'resize.atalaiaDlg' + id, function () {
		ajustarDialogo( $dlg );
	} );
	return $dlg;
};

var dialogos = 0;

/**
 * Faz o diálogo caber na janela: limita a altura do conteúdo (que passa a rolar) ao
 * que sobra da janela tirando o título e os botões, e o reposiciona. O maxHeight do
 * jQuery UI 1.9 só vale ao redimensionar com o mouse, por isso o ajuste é feito aqui.
 */
function ajustarDialogo( $dlg ) {
	var $ui = $dlg.closest( '.ui-dialog' ),
		janela = window.innerHeight || $( window ).height(),
		largura = window.innerWidth || $( window ).width(),
		resto, alto;

	if ( !$ui.length ) {
		return;
	}
	if ( $ui.outerWidth() > largura - 16 ) {
		$ui.css( 'width', Math.max( 200, largura - 16 ) + 'px' );
	}
	resto = ( $ui.outerHeight() - $dlg.outerHeight() ) || 110;
	alto = Math.max( 120, janela - resto - 24 );
	$dlg.css( { maxHeight: alto + 'px', overflowY: 'auto', height: 'auto' } );
	$ui.css( {
		top: Math.max( 8, ( window.pageYOffset || 0 ) + ( janela - $ui.outerHeight() ) / 2 ) + 'px',
		left: Math.max( 8, ( window.pageXOffset || 0 ) + ( largura - $ui.outerWidth() ) / 2 ) + 'px'
	} );
}

atalaia.ajustarDialogo = ajustarDialogo;

atalaia.fechar = function ( $dlg ) {
	$dlg.dialog( 'close' );
};

atalaia.avisar = function ( texto, tipo ) {
	mw.notify( texto, { title: atalaia.msg( 'core-nome' ), type: tipo || 'info' } );
};

/*
 * Cache de promessas por chave: a primeira chamada busca, as seguintes reaproveitam.
 * Uma busca que falha sai do cache, para ser tentada de novo.
 */
var memo = {};

atalaia.memo = function ( chave, fn ) {
	if ( !memo[ chave ] ) {
		memo[ chave ] = fn();
		memo[ chave ].then( null, function () {
			delete memo[ chave ];
		} );
	}
	return memo[ chave ];
};

atalaia.esquecer = function ( chave ) {
	delete memo[ chave ];
};

/* ------------------------------------------------------------------ *
 * Registro de ações (Atalaia-acoes.js e Atalaia-ronda.js)
 * ------------------------------------------------------------------ */

/**
 * @param {Object} acao
 * @param {string} acao.id
 * @param {string} acao.label Rótulo (dica do ícone)
 * @param {string} [acao.title] Descrição mais longa
 * @param {string} acao.icon Nome em atalaia.icones
 * @param {string} [acao.tipo] 'perigo' | 'aviso' | 'navegar' (cor do ícone)
 * @param {string} [acao.grupo] Grupo na barra ('reverter', 'usuario', 'pagina', 'navegar', 'links', 'ronda'):
 *   um separador aparece entre grupos
 * @param {string} [acao.origem] 'atalaia' | 'ronda'
 * @param {Function} [acao.disponivel] function ( item ) → boolean
 * @param {Function} acao.executar function ( item, app )
 */
atalaia.registrarAcao = function ( acao ) {
	atalaia.acoes = atalaia.acoes.filter( function ( a ) {
		return a.id !== acao.id;
	} );
	atalaia.acoes.push( $.extend( { origem: 'atalaia' }, acao ) );
};

atalaia.acao = function ( id ) {
	return atalaia.acoes.filter( function ( a ) {
		return a.id === id;
	} )[ 0 ] || null;
};

/* ------------------------------------------------------------------ *
 * Inicialização
 * ------------------------------------------------------------------ */

/**
 * Chamado pelo carregador (e pelo pacote de console) depois que todos os arquivos
 * rodaram: busca os direitos e, na página Especial:Página em branco/Atalaia, monta
 * a tela cheia. Dispara o hook atalaia.ready.
 * @return {jQuery.Promise}
 */
atalaia.iniciar = function () {
	if ( atalaia.iniciando ) {
		return atalaia.iniciando;
	}
	// Modo de demonstração: a API vira uma wiki de mentira, com todos os direitos
	if ( atalaia.demo && atalaia.demo.pedida() ) {
		atalaia.demo.ativar();
	}
	atalaia.iniciando = mw.user.getRights().then( function ( rights ) {
		atalaia.rights = atalaia.demo && atalaia.demo.ativo ? atalaia.demo.direitos.slice() : rights || [];
		atalaia.iniciado = true;
		if ( atalaia.ehPaginaApp() && atalaia.montar ) {
			atalaia.montar( 'tela' );
		}
		mw.hook( 'atalaia.ready' ).fire( atalaia );
		return atalaia;
	} );
	return atalaia.iniciando;
};

// Como gadget (sem o carregador): inicia quando o documento fica pronto. jQuery 3
// executa isto depois do código síncrono, ou seja, depois de todos os arquivos.
$( function () {
	if ( atalaia.montar ) {
		atalaia.iniciar();
	}
} );

}() );
