/**
 * Atalaia — filtros de edições
 *
 * Filtros próprios, por expressões regulares, no estilo do wikifilters: cada filtro
 * tem as suas condições (título, resumo, usuário, etiquetas, texto acrescentado ou
 * removido, domínios, isenções) e as suas ações (ocultar, destacar com uma cor,
 * fixar no topo da fila, tocar um som, notificação do sistema). Valem para todas as
 * filas, depois dos filtros de cada fila.
 *
 * Onde ficam: numa página JSON da wiki, por padrão Usuário:<você>/Atalaia-filtros.json
 * (só você e os administradores de interface podem editá-la), que se edita à mão ou
 * pelo diálogo Filtros. Também é possível seguir as listas de outras pessoas
 * (filtros.paginas, só leitura) e pôr filtros no common.js (filtros.lista).
 *
 * Formato da página:
 *   {
 *     "filtros": [
 *       {
 *         "id": "spotify",
 *         "nome": "Ligações do Spotify",
 *         "adicionado": [ "open\\.spotify\\.com", "spotify:(track|album|artist)" ],
 *         "dominios": [ 0 ],
 *         "isentos": [ "extendedconfirmed" ],
 *         "acoes": { "destacar": "laranja", "fixar": true, "som": "bipe" }
 *       }
 *     ]
 *   }
 *
 * Condições (todas opcionais; as preenchidas precisam casar todas):
 *   titulo, resumo, usuario, etiquetas: expressão regular ou lista delas
 *   adicionado, removido: sobre o texto acrescentado ou tirado pela edição (o diff é
 *     baixado só para as edições que já passaram nas outras condições do filtro)
 *   todos: numa lista, todas as expressões precisam casar (padrão: basta uma)
 *   maiusculas: diferenciar maiúsculas de minúsculas (padrão: não)
 *   dominios: [ números ]; isentos: [ grupos ]; edicoesMax: número
 *   ativo: false desliga o filtro
 * Ações (acoes):
 *   ocultar: a edição não entra na fila (vale mais que as outras ações)
 *   destacar: 'vermelho' | 'laranja' | 'amarelo' | 'verde' | 'azul' | 'roxo'
 *   fixar: fica no topo da fila (e é a próxima a abrir)
 *   som: 'bipe' | 'duplo' | 'alarme' | 'suave' | endereço de um arquivo de áudio
 *   notificar: notificação do sistema quando a janela não está à vista
 *
 * Funções puras (testadas em tests/filtros.test.js): normalizar, ler, serializar,
 * textos, avaliar, verificar. Rede: carregar, salvar, completar.
 */
( function ( atalaia ) {
'use strict';

var CAMPOS = [ 'titulo', 'resumo', 'usuario', 'etiquetas', 'adicionado', 'removido' ],
	CONTEUDO = [ 'adicionado', 'removido' ],
	CORES = [ 'vermelho', 'laranja', 'amarelo', 'verde', 'azul', 'roxo' ],
	// [ frequência (Hz), início (s), duração (s) ]
	SONS = {
		bipe: [ [ 880, 0, 0.15 ] ],
		duplo: [ [ 880, 0, 0.12 ], [ 880, 0.18, 0.12 ] ],
		alarme: [ [ 988, 0, 0.12 ], [ 740, 0.14, 0.12 ], [ 988, 0.28, 0.12 ], [ 740, 0.42, 0.12 ] ],
		suave: [ [ 523, 0, 0.25 ], [ 659, 0.14, 0.35 ] ]
	};

function cfg() {
	return atalaia.config.filtros || {};
}

/* ================================================================== *
 * Funções puras
 * ================================================================== */

/** Lista de textos (aceita um texto só, uma lista ou nada) */
function lista( v ) {
	if ( v === undefined || v === null || v === '' ) {
		return [];
	}
	return ( Array.isArray( v ) ? v : [ v ] ).map( function ( x ) {
		return String( x );
	} ).filter( function ( x ) {
		return x.trim() !== '';
	} );
}

function identificador( texto ) {
	return String( texto || '' ).toLowerCase().normalize( 'NFD' ).replace( /[̀-ͯ]/g, '' )
		.replace( /[^a-z0-9]+/g, '-' ).replace( /^-+|-+$/g, '' ).slice( 0, 40 );
}

/**
 * Filtro como veio (da página, do common.js ou do editor) → filtro pronto para uso,
 * com as expressões compiladas (re) e os problemas encontrados (erros).
 * @param {Object} f
 * @param {string} [origem] Página de onde veio ('' = common.js)
 * @param {number} [n] Posição na lista (para o id de quem não tem)
 */
function normalizar( f, origem, n ) {
	var acoes = ( f && typeof f.acoes === 'object' && f.acoes ) || {},
		destacar = acoes.destacar === true ? 'amarelo' : String( acoes.destacar || '' ),
		r = {
			id: String( ( f && f.id ) || identificador( f && f.nome ) || 'filtro-' + ( ( n || 0 ) + 1 ) ),
			nome: String( ( f && f.nome ) || ( f && f.id ) || atalaia.msg( 'filtros-sem-nome' ) ),
			ativo: !f || f.ativo !== false,
			origem: origem || '',
			todos: !!( f && f.todos ),
			maiusculas: !!( f && f.maiusculas ),
			dominios: [].concat( ( f && f.dominios ) === undefined || ( f && f.dominios ) === null ? [] : f.dominios )
				.map( Number ).filter( function ( d ) {
					return !isNaN( d );
				} ),
			isentos: lista( f && f.isentos ).map( function ( g ) {
				return g.trim().toLowerCase();
			} ),
			edicoesMax: f && typeof f.edicoesMax === 'number' && f.edicoesMax >= 0 ? f.edicoesMax : null,
			acoes: {
				ocultar: !!acoes.ocultar,
				destacar: CORES.indexOf( destacar ) !== -1 ? destacar : '',
				fixar: !!acoes.fixar,
				som: acoes.som ? String( acoes.som ) : '',
				notificar: !!acoes.notificar
			},
			re: {},
			erros: []
		};

	r.chave = r.origem + '#' + r.id;
	CAMPOS.forEach( function ( c ) {
		r[ c ] = lista( f && f[ c ] );
		r.re[ c ] = [];
		r[ c ].forEach( function ( texto ) {
			try {
				r.re[ c ].push( new RegExp( texto, r.maiusculas ? 'm' : 'im' ) );
			} catch ( e ) {
				r.erros.push( atalaia.msg( 'filtros-erro-regex', atalaia.msg( 'filtros-campo-' + c ), texto, e.message ) );
			}
		} );
	} );
	if ( !CAMPOS.some( function ( c ) {
		return r[ c ].length;
	} ) ) {
		r.erros.push( atalaia.msg( 'filtros-erro-sem-condicao' ) );
	}
	if ( acoes.destacar && !r.acoes.destacar ) {
		r.erros.push( atalaia.msg( 'filtros-erro-cor', String( acoes.destacar ) ) );
	}
	if ( r.acoes.som && !SONS[ r.acoes.som ] && !/^https:\/\//.test( r.acoes.som ) ) {
		r.erros.push( atalaia.msg( 'filtros-erro-som', r.acoes.som ) );
	}
	return r;
}

/** O filtro precisa do texto da edição (diff)? */
function precisaTexto( f ) {
	return CONTEUDO.some( function ( c ) {
		return f.re[ c ].length > 0;
	} );
}

/**
 * Texto de uma página de filtros → lista de filtros normalizados.
 * Aceita { "filtros": [ … ] } ou só a lista. Lança um erro legível se o JSON não serve.
 */
function ler( texto, origem ) {
	var dados, filtros, ids = {};

	if ( !String( texto || '' ).trim() ) {
		return [];
	}
	try {
		dados = JSON.parse( texto );
	} catch ( e ) {
		throw new Error( atalaia.msg( 'filtros-erro-json', e.message ) );
	}
	filtros = Array.isArray( dados ) ? dados : dados && dados.filtros;
	if ( !Array.isArray( filtros ) ) {
		throw new Error( atalaia.msg( 'filtros-erro-formato' ) );
	}
	return filtros.filter( function ( f ) {
		return f && typeof f === 'object';
	} ).map( function ( f, i ) {
		var r = normalizar( f, origem, i );

		// ids repetidos estragariam as chaves (contagem, filtros desligados)
		while ( ids[ r.id ] ) {
			r.id += '-' + ( i + 1 );
			r.chave = r.origem + '#' + r.id;
		}
		ids[ r.id ] = true;
		return r;
	} );
}

/** Filtro normalizado → o objeto gravado na página (só o que difere do padrão) */
function paraGravar( f ) {
	var o = { id: f.id, nome: f.nome },
		acoes = {};

	if ( !f.ativo ) {
		o.ativo = false;
	}
	CAMPOS.forEach( function ( c ) {
		if ( f[ c ].length ) {
			o[ c ] = f[ c ].length === 1 ? f[ c ][ 0 ] : f[ c ].slice();
		}
	} );
	if ( f.todos ) {
		o.todos = true;
	}
	if ( f.maiusculas ) {
		o.maiusculas = true;
	}
	if ( f.dominios.length ) {
		o.dominios = f.dominios.slice();
	}
	if ( f.isentos.length ) {
		o.isentos = f.isentos.slice();
	}
	if ( f.edicoesMax !== null ) {
		o.edicoesMax = f.edicoesMax;
	}
	Object.keys( f.acoes ).forEach( function ( a ) {
		if ( f.acoes[ a ] ) {
			acoes[ a ] = f.acoes[ a ];
		}
	} );
	o.acoes = acoes;
	return o;
}

/** Lista de filtros → texto da página (JSON com tabulações, fácil de editar à mão) */
function serializar( filtros ) {
	return JSON.stringify( { filtros: filtros.map( paraGravar ) }, null, '\t' );
}

/**
 * Texto acrescentado e removido por uma edição, a partir do diff do MediaWiki
 * (action=compare, difftype=table). Nas linhas mudadas, só os trechos marcados
 * (<ins>/<del>) contam; as linhas novas ou tiradas inteiras contam inteiras.
 * @param {Object} d { corpo: HTML do diff } ou { novo: texto da página nova }
 * @return {Object} { adicionado, removido }, uma linha por linha do diff
 */
function textos( d ) {
	var doc, tabela;

	function coletar( seletor, marca ) {
		return [].map.call( tabela.querySelectorAll( seletor ), function ( td ) {
			var partes = td.querySelectorAll( marca );

			return partes.length ? [].map.call( partes, function ( p ) {
				return p.textContent;
			} ).join( ' ' ) : td.textContent;
		} ).join( '\n' );
	}

	if ( !d ) {
		return { adicionado: '', removido: '' };
	}
	if ( d.novo !== undefined ) {
		return { adicionado: String( d.novo || '' ), removido: '' };
	}
	// Num documento à parte: nada do diff é carregado nem executado
	doc = document.implementation.createHTMLDocument( '' );
	tabela = doc.createElement( 'table' );
	tabela.innerHTML = d.corpo || '';
	return {
		adicionado: coletar( 'td.diff-addedline', 'ins' ),
		removido: coletar( 'td.diff-deletedline', 'del' )
	};
}

function casa( expressoes, valores, todos ) {
	function uma( re ) {
		return valores.some( function ( v ) {
			return re.test( v );
		} );
	}
	if ( !expressoes.length ) {
		return true;
	}
	return todos ? expressoes.every( uma ) : expressoes.some( uma );
}

/**
 * Um filtro casa com a edição?
 * @param {Object} f Filtro normalizado
 * @param {Object} item Item da fila (com .info, os dados da conta)
 * @param {Object} [texto] { adicionado, removido } (atalaia.filtros.textos)
 * @return {boolean|null} null = as outras condições casam, falta o texto da edição
 */
function avaliar( f, item, texto ) {
	var info = item.info,
		grupos = info ? ( info.groups || [] ).map( function ( g ) {
			return g.toLowerCase();
		} ) : [ '*' ];

	if ( !f.ativo || f.erros.length ) {
		return false;
	}
	if ( f.dominios.length && f.dominios.indexOf( Number( item.ns ) ) === -1 ) {
		return false;
	}
	if ( f.isentos.some( function ( g ) {
		return grupos.indexOf( g ) !== -1;
	} ) ) {
		return false;
	}
	if ( f.edicoesMax !== null && info && typeof info.editcount === 'number' && info.editcount > f.edicoesMax ) {
		return false;
	}
	if ( !casa( f.re.titulo, [ item.pagina || '' ], f.todos ) ||
		!casa( f.re.resumo, [ item.resumo || '' ], f.todos ) ||
		!casa( f.re.usuario, [ item.usuario || '' ], f.todos ) ||
		( f.re.etiquetas.length && !casa( f.re.etiquetas, item.etiquetas || [], f.todos ) ) ) {
		return false;
	}
	if ( !precisaTexto( f ) ) {
		return true;
	}
	if ( !texto ) {
		return null;
	}
	return casa( f.re.adicionado, [ texto.adicionado || '' ], f.todos ) &&
		casa( f.re.removido, [ texto.removido || '' ], f.todos );
}

/** O que o item guarda de cada filtro que casou */
function resumo( f ) {
	return { chave: f.chave, nome: f.nome, cor: f.acoes.destacar, fixar: f.acoes.fixar, ocultar: f.acoes.ocultar,
		som: f.acoes.som, notificar: f.acoes.notificar };
}

/** Marca no item os filtros que casaram: filtros, cor, fixado, ocultado */
function marcar( item, casados ) {
	var cor = casados.filter( function ( f ) {
		return f.cor;
	} )[ 0 ];

	item.filtros = casados;
	item.cor = cor ? cor.cor : '';
	item.fixado = casados.some( function ( f ) {
		return f.fixar;
	} );
	item.ocultado = casados.some( function ( f ) {
		return f.ocultar;
	} );
	return item;
}

/**
 * Avalia uma edição com uma lista de filtros, sem rede.
 * @return {Object} { casados: [ resumo ], pendentes: [ filtro ] } — pendentes são os
 *   filtros que só se decidem com o texto da edição. Se algum filtro que já casou
 *   oculta a edição, não há pendentes (ela sai de qualquer jeito).
 */
function verificar( item, filtros ) {
	var casados = [],
		pendentes = [];

	( filtros || ativos() ).forEach( function ( f ) {
		var r = avaliar( f, item );

		if ( r === true ) {
			casados.push( resumo( f ) );
		} else if ( r === null ) {
			pendentes.push( f );
		}
	} );
	if ( casados.some( function ( f ) {
		return f.ocultar;
	} ) ) {
		pendentes = [];
	}
	marcar( item, casados );
	return { casados: casados, pendentes: pendentes };
}

/* ================================================================== *
 * Estado: filtros carregados
 * ================================================================== */

var estado = {
	// [ { pagina, propria, filtros: [ normalizados ], erro, existe, revid } ]
	fontes: [],
	carregado: false,
	// Edições que casaram com cada filtro nesta sessão: { chave: { revid: true } }
	acertos: {}
};

/** Página própria de filtros (Usuário:<você>/Atalaia-filtros.json) */
function propria() {
	var eu = atalaia.demo && atalaia.demo.ativo ? atalaia.demo.EU : mw.config.get( 'wgUserName' );

	if ( cfg().pagina ) {
		return String( cfg().pagina ).replace( /\$1/g, eu || '' );
	}
	return eu ? 'User:' + eu + '/Atalaia-filtros.json' : null;
}

/** Todos os filtros conhecidos, das páginas e do common.js */
function todos() {
	var r = [];

	estado.fontes.forEach( function ( fonte ) {
		r = r.concat( fonte.filtros );
	} );
	return r;
}

/** Os filtros em uso: ligados, sem erros e não desligados nas preferências */
function ativos() {
	var desligados = cfg().desligados || [];

	if ( cfg().ativo === false ) {
		return [];
	}
	return todos().filter( function ( f ) {
		return f.ativo && !f.erros.length && desligados.indexOf( f.chave ) === -1;
	} );
}

/** Filtros do common.js (filtros.lista) como uma fonte só de leitura */
function fonteConfig() {
	var lista = cfg().lista || [];

	return lista.length ? { pagina: '', propria: false, filtros: lista.map( function ( f, i ) {
		return normalizar( f, '', i );
	} ), erro: null, existe: true } : null;
}

/**
 * Lê as páginas de filtros (a sua e as que você segue), numa consulta só.
 * @return {jQuery.Promise} resolve sempre (as falhas ficam em fontes[ n ].erro)
 */
function carregar() {
	var minha = propria(),
		paginas = ( minha ? [ minha ] : [] ).concat( ( cfg().paginas || [] ).filter( function ( p ) {
			return p && p !== minha;
		} ) ),
		extra = fonteConfig();

	if ( !paginas.length ) {
		estado.fontes = extra ? [ extra ] : [];
		estado.carregado = true;
		return $.Deferred().resolve( estado.fontes ).promise();
	}
	return atalaia.api.get( {
		action: 'query',
		prop: 'revisions',
		titles: paginas.join( '|' ),
		rvprop: 'ids|content',
		rvslots: 'main',
		formatversion: 2
	} ).then( function ( d ) {
		var q = ( d && d.query ) || {},
			nomes = {};

		// A API devolve os títulos normalizados ("User:" → "Usuário(a):")
		( q.normalized || [] ).forEach( function ( n ) {
			nomes[ n.from ] = n.to;
		} );
		estado.fontes = paginas.map( function ( p ) {
			var titulo = nomes[ p ] || p,
				pg = ( q.pages || [] ).filter( function ( x ) {
					return x.title === titulo;
				} )[ 0 ],
				rev = pg && pg.revisions && pg.revisions[ 0 ],
				fonte = { pagina: titulo, propria: p === minha, filtros: [], erro: null, existe: !!rev, revid: rev ? rev.revid : 0 };

			if ( rev ) {
				try {
					fonte.filtros = ler( rev.slots ? rev.slots.main.content : rev.content, titulo );
				} catch ( e ) {
					fonte.erro = e.message;
				}
			}
			return fonte;
		} );
		if ( extra ) {
			estado.fontes.push( extra );
		}
		estado.carregado = true;
		return estado.fontes;
	}, function ( c, dados ) {
		// Sem rede: ficam os filtros já carregados
		estado.fontes.forEach( function ( f ) {
			f.erro = f.erro || atalaia.erro( c, dados );
		} );
		estado.carregado = true;
		return $.Deferred().resolve( estado.fontes ).promise();
	} );
}

/** A sua fonte (a página própria), criada vazia se ainda não existe */
function fontePropria() {
	var minha = estado.fontes.filter( function ( f ) {
		return f.propria;
	} )[ 0 ];

	if ( !minha && propria() ) {
		minha = { pagina: propria(), propria: true, filtros: [], erro: null, existe: false, revid: 0 };
		estado.fontes.unshift( minha );
	}
	return minha;
}

/**
 * Grava a sua lista de filtros na página própria e passa a usá-la na hora.
 * Na simulação, nada é gravado, mas os filtros valem até recarregar a página.
 * @param {Object[]} filtros Normalizados (ou como na página)
 * @return {jQuery.Promise}
 */
function salvar( filtros ) {
	var fonte = fontePropria(),
		lista = filtros.map( function ( f, i ) {
			return f.re ? f : normalizar( f, fonte.pagina, i );
		} );

	lista.forEach( function ( f ) {
		f.origem = fonte.pagina;
		f.chave = fonte.pagina + '#' + f.id;
	} );
	fonte.filtros = lista;
	fonte.erro = null;
	return atalaia.post( {
		action: 'edit',
		title: fonte.pagina,
		text: serializar( lista ),
		summary: atalaia.msg( 'filtros-resumo', lista.length ),
		contentmodel: 'json',
		watchlist: 'nochange'
	} ).then( function ( r ) {
		fonte.existe = true;
		fonte.revid = ( r && r.edit && r.edit.newrevid ) || fonte.revid;
		return r;
	} );
}

/* ---------------- Texto das edições (diff), com limite de buscas simultâneas ---------------- */

var MAX_BUSCAS = 4,
	emCurso = 0,
	esperando = [];

function proximaBusca() {
	var p;

	while ( emCurso < MAX_BUSCAS && esperando.length ) {
		p = esperando.shift();
		emCurso++;
		p.fn().always( function () {
			emCurso--;
			proximaBusca();
		} ).then( p.d.resolve, p.d.reject );
	}
}

/** Texto acrescentado e removido pela edição (o mesmo diff que a tela mostra, em cache) */
function texto( item ) {
	var d = $.Deferred();

	esperando.push( { d: d, fn: function () {
		return atalaia.fila.diff( item, false );
	} } );
	proximaBusca();
	return d.promise().then( textos );
}

/**
 * Termina a avaliação dos filtros pendentes de uma edição, com o texto dela.
 * Resolve sempre, com o item marcado (sem o texto, os pendentes não casam).
 */
function completar( item, r ) {
	if ( !r.pendentes.length ) {
		return $.Deferred().resolve( item ).promise();
	}
	return texto( item ).then( function ( t ) {
		r.pendentes.forEach( function ( f ) {
			if ( avaliar( f, item, t ) ) {
				r.casados.push( resumo( f ) );
			}
		} );
		marcar( item, r.casados );
		return item;
	}, function () {
		return $.Deferred().resolve( item ).promise();
	} );
}

/** Conta a edição para cada filtro que casou (uma vez por versão) */
function contar( item ) {
	( item.filtros || [] ).forEach( function ( f ) {
		( estado.acertos[ f.chave ] = estado.acertos[ f.chave ] || {} )[ item.revid ] = true;
	} );
}

function acertos( chave ) {
	return Object.keys( estado.acertos[ chave ] || {} ).length;
}

/* ---------------- Som e notificação ---------------- */

var audio = null,
	ultimoSom = 0,
	avisados = {};

function contexto() {
	var Ctx = window.AudioContext || window.webkitAudioContext;

	if ( !audio && Ctx ) {
		try {
			audio = new Ctx();
		} catch ( e ) {
			audio = null;
		}
	}
	if ( audio && audio.state === 'suspended' && audio.resume ) {
		audio.resume();
	}
	return audio;
}

/**
 * Toca um som: um dos sons prontos (bipe, duplo, alarme, suave) ou um arquivo de
 * áudio (https://…). Os navegadores só tocam depois do primeiro clique ou tecla na página.
 * @return {boolean} conseguiu tocar
 */
function tocar( nome ) {
	var volume = Math.max( 0.01, Math.min( 1, Number( cfg().volume ) || 0.5 ) ),
		ctx, a;

	if ( /^https:\/\//.test( nome || '' ) ) {
		try {
			a = new window.Audio( nome );
			a.volume = volume;
			a.play().catch( function () {} );
			return true;
		} catch ( e ) {
			return false;
		}
	}
	ctx = SONS[ nome ] && contexto();
	if ( !ctx ) {
		return false;
	}
	SONS[ nome ].forEach( function ( n ) {
		var osc = ctx.createOscillator(),
			ganho = ctx.createGain(),
			t = ctx.currentTime + n[ 1 ];

		osc.type = 'sine';
		osc.frequency.value = n[ 0 ];
		ganho.gain.setValueAtTime( 0.0001, t );
		ganho.gain.exponentialRampToValueAtTime( volume, t + 0.015 );
		ganho.gain.exponentialRampToValueAtTime( 0.0001, t + n[ 2 ] );
		osc.connect( ganho );
		ganho.connect( ctx.destination );
		osc.start( t );
		osc.stop( t + n[ 2 ] + 0.02 );
	} );
	return true;
}

/**
 * Som e notificação dos filtros das edições que acabaram de entrar numa fila. Uma
 * vez por versão, mesmo que ela entre em várias filas; um som por vez.
 */
function alertar( itens ) {
	var som = '',
		notificar = null;

	itens.forEach( function ( it ) {
		if ( !( it.filtros || [] ).length || avisados[ it.revid ] ) {
			return;
		}
		avisados[ it.revid ] = true;
		it.filtros.forEach( function ( f ) {
			som = som || f.som;
			if ( f.notificar && !notificar ) {
				notificar = { item: it, filtro: f };
			}
		} );
	} );
	if ( som && Date.now() - ultimoSom > 1000 ) {
		ultimoSom = Date.now();
		tocar( som );
	}
	if ( notificar && document.hidden && atalaia.notificarSistema ) {
		atalaia.notificarSistema( atalaia.msg( 'filtros-notificacao-titulo', notificar.filtro.nome ),
			atalaia.msg( 'interface-alerta-texto', notificar.item.pagina, notificar.item.usuario ) );
	}
}

// O navegador só libera o som depois de um gesto na página
$( document ).one( 'click keydown', function () {
	if ( ativos().some( function ( f ) {
		return SONS[ f.acoes.som ];
	} ) ) {
		contexto();
	}
} );

/* ================================================================== *
 * Diálogos: lista de filtros e editor
 * ================================================================== */

function el( tag, cls, texto ) {
	var $e = $( document.createElement( tag ) );

	if ( cls ) {
		$e.attr( 'class', cls );
	}
	if ( texto !== undefined && texto !== null ) {
		$e.text( texto );
	}
	return $e;
}

/** Cópia independente de um filtro normalizado */
function copia( f ) {
	return normalizar( paraGravar( f ), f.origem );
}

/**
 * Testa um filtro com uma edição, sem marcá-la.
 * @return {jQuery.Promise} resolve com true ou false
 */
function testar( f, item ) {
	var r = avaliar( $.extend( {}, f, { ativo: true } ), item );

	if ( r !== null ) {
		return $.Deferred().resolve( r ).promise();
	}
	return texto( item ).then( function ( t ) {
		return !!avaliar( $.extend( {}, f, { ativo: true } ), item, t );
	}, function () {
		return $.Deferred().resolve( false ).promise();
	} );
}

/** Uma linha de resumo das condições de um filtro */
function descreverCondicoes( f ) {
	var partes = [];

	CAMPOS.forEach( function ( c ) {
		if ( f[ c ].length ) {
			partes.push( atalaia.msg( 'filtros-campo-' + c ) + ': ' + f[ c ].join( f.todos ? ' & ' : ' | ' ) );
		}
	} );
	if ( f.dominios.length ) {
		partes.push( atalaia.msg( 'filtros-campo-dominios' ) + ': ' + f.dominios.join( '|' ) );
	}
	if ( f.isentos.length ) {
		partes.push( atalaia.msg( 'filtros-campo-isentos' ) + ': ' + f.isentos.join( ', ' ) );
	}
	if ( f.edicoesMax !== null ) {
		partes.push( atalaia.msg( 'filtros-campo-edicoes-max' ) + ': ' + f.edicoesMax );
	}
	return partes.join( ' · ' );
}

/** Pílulas das ações de um filtro */
function pilulasAcoes( f ) {
	var r = [];

	if ( f.acoes.ocultar ) {
		r.push( el( 'span', 'atalaia-pilula', atalaia.msg( 'filtros-acao-ocultar' ) ).prepend( atalaia.icone( 'ignorar' ) ) );
	}
	if ( f.acoes.destacar ) {
		r.push( el( 'span', 'atalaia-pilula atalaia-pilula-filtro atalaia-pilula-filtro-' + f.acoes.destacar,
			atalaia.msg( 'filtros-cor-' + f.acoes.destacar ) ) );
	}
	if ( f.acoes.fixar ) {
		r.push( el( 'span', 'atalaia-pilula', atalaia.msg( 'filtros-acao-fixar' ) ).prepend( atalaia.icone( 'fixar' ) ) );
	}
	if ( f.acoes.som ) {
		r.push( el( 'span', 'atalaia-pilula', SONS[ f.acoes.som ] ? atalaia.msg( 'filtros-som-' + f.acoes.som ) : atalaia.msg( 'filtros-som-arquivo' ) )
			.prepend( atalaia.icone( 'som' ) ) );
	}
	if ( f.acoes.notificar ) {
		r.push( el( 'span', 'atalaia-pilula', atalaia.msg( 'filtros-acao-notificar' ) ).prepend( atalaia.icone( 'alerta' ) ) );
	}
	return r;
}

/**
 * Editor de um filtro.
 * @param {Object|null} f Filtro normalizado (null = novo)
 * @param {Object} app A tela (para testar com a edição aberta)
 * @param {Function} pronto function ( filtro normalizado )
 */
function editor( f, app, pronto ) {
	var novo = !f,
		base = f || normalizar( { nome: atalaia.msg( 'filtros-novo-nome' ), acoes: { destacar: 'amarelo' } } ),
		$form = el( 'div', 'atalaia-preferencias atalaia-editor-filtro' ),
		$erros = el( 'div', 'atalaia-filtro-erros atalaia-erro' ).attr( 'role', 'alert' ),
		$teste = el( 'span', 'atalaia-filtro-teste-resultado' ).attr( 'aria-live', 'polite' ),
		campos = {},
		$dlg;

	function linha( rotulo, $c, dica ) {
		var $l = $( '<label class="atalaia-linha"></label>' ).append( $( '<span></span>' ).text( rotulo ), $c );

		if ( dica ) {
			$l.attr( 'title', dica );
		}
		return $l.appendTo( $form );
	}

	function check( chave, rotulo, valor ) {
		campos[ chave ] = $( '<input type="checkbox">' ).prop( 'checked', !!valor ).attr( 'data-campo', chave );
		$( '<label class="atalaia-check"></label>' ).append( campos[ chave ], document.createTextNode( ' ' + rotulo ) ).appendTo( $form );
	}

	function ler() {
		var o = {
			id: base.id,
			nome: campos.nome.val().trim(),
			ativo: campos.ativo.prop( 'checked' ),
			todos: campos.todos.prop( 'checked' ),
			maiusculas: campos.maiusculas.prop( 'checked' ),
			dominios: campos.dominios.val().split( /[|,\s]+/ ).filter( function ( x ) {
				return /^-?\d+$/.test( x );
			} ).map( Number ),
			isentos: campos.isentos.val().split( /[,|\s]+/ ).filter( Boolean ),
			edicoesMax: campos.edicoesMax.val().trim() === '' ? null : Number( campos.edicoesMax.val() ),
			acoes: {
				ocultar: campos.ocultar.prop( 'checked' ),
				destacar: campos.destacar.val(),
				fixar: campos.fixar.prop( 'checked' ),
				som: campos.som.val() === 'arquivo' ? campos.somArquivo.val().trim() : campos.som.val(),
				notificar: campos.notificar.prop( 'checked' )
			}
		};

		CAMPOS.forEach( function ( c ) {
			o[ c ] = campos[ c ].val().split( '\n' ).filter( function ( x ) {
				return x.trim() !== '';
			} );
		} );
		if ( novo || !o.id ) {
			o.id = identificador( o.nome ) || 'filtro-' + Date.now().toString( 36 );
		}
		return normalizar( o, base.origem );
	}

	function mostrarErros( r ) {
		$erros.empty().toggle( !!r.erros.length );
		r.erros.forEach( function ( e ) {
			el( 'div', '', e ).appendTo( $erros );
		} );
		return !r.erros.length;
	}

	$form.append( $erros.hide() );
	campos.nome = $( '<input type="text" class="atalaia-campo">' ).val( base.nome );
	linha( atalaia.msg( 'filtros-campo-nome' ), campos.nome );
	check( 'ativo', atalaia.msg( 'filtros-campo-ativo' ), base.ativo );

	el( 'h3', 'atalaia-secao', atalaia.msg( 'filtros-secao-condicoes' ) ).appendTo( $form );
	el( 'p', 'atalaia-dica', atalaia.msg( 'filtros-dica-condicoes' ) ).appendTo( $form );
	CAMPOS.forEach( function ( c ) {
		campos[ c ] = $( '<textarea class="atalaia-campo atalaia-regex" rows="2" spellcheck="false"></textarea>' )
			.attr( 'data-campo', c ).val( base[ c ].join( '\n' ) );
		linha( atalaia.msg( 'filtros-campo-' + c ), campos[ c ], atalaia.msg( 'filtros-dica-' + c ) );
	} );
	check( 'todos', atalaia.msg( 'filtros-campo-todos' ), base.todos );
	check( 'maiusculas', atalaia.msg( 'filtros-campo-maiusculas' ), base.maiusculas );

	el( 'h3', 'atalaia-secao', atalaia.msg( 'filtros-secao-quem' ) ).appendTo( $form );
	campos.dominios = $( '<input type="text" class="atalaia-campo">' ).attr( 'data-campo', 'dominios' ).val( base.dominios.join( '|' ) );
	linha( atalaia.msg( 'filtros-campo-dominios' ), campos.dominios, atalaia.msg( 'filtros-dica-dominios' ) );
	campos.isentos = $( '<input type="text" class="atalaia-campo" list="atalaia-filtro-grupos">' ).attr( 'data-campo', 'isentos' ).val( base.isentos.join( ', ' ) );
	$form.append( $( '<datalist id="atalaia-filtro-grupos"></datalist>' ).append(
		( ( atalaia.catalogo && atalaia.catalogo.gruposSugeridos ) || [] ).map( function ( g ) {
			return $( '<option></option>' ).val( g );
		} ) ) );
	linha( atalaia.msg( 'filtros-campo-isentos' ), campos.isentos, atalaia.msg( 'filtros-dica-isentos' ) );
	campos.edicoesMax = $( '<input type="number" class="atalaia-campo atalaia-numero" min="0">' ).attr( 'data-campo', 'edicoesMax' )
		.val( base.edicoesMax === null ? '' : base.edicoesMax );
	linha( atalaia.msg( 'filtros-campo-edicoes-max' ), campos.edicoesMax );

	el( 'h3', 'atalaia-secao', atalaia.msg( 'filtros-secao-acoes' ) ).appendTo( $form );
	check( 'ocultar', atalaia.msg( 'filtros-acao-ocultar-dica' ), base.acoes.ocultar );
	campos.destacar = $( '<select class="atalaia-campo"></select>' ).attr( 'data-campo', 'destacar' ).append(
		$( '<option value=""></option>' ).text( atalaia.msg( 'filtros-cor-nenhuma' ) ),
		CORES.map( function ( c ) {
			return $( '<option></option>' ).val( c ).text( atalaia.msg( 'filtros-cor-' + c ) );
		} ) ).val( base.acoes.destacar );
	linha( atalaia.msg( 'filtros-acao-destacar' ), campos.destacar );
	check( 'fixar', atalaia.msg( 'filtros-acao-fixar-dica' ), base.acoes.fixar );
	campos.som = $( '<select class="atalaia-campo"></select>' ).attr( 'data-campo', 'som' ).append(
		$( '<option value=""></option>' ).text( atalaia.msg( 'filtros-som-nenhum' ) ),
		Object.keys( SONS ).map( function ( n ) {
			return $( '<option></option>' ).val( n ).text( atalaia.msg( 'filtros-som-' + n ) );
		} ),
		$( '<option value="arquivo"></option>' ).text( atalaia.msg( 'filtros-som-arquivo' ) )
	).val( !base.acoes.som || SONS[ base.acoes.som ] ? base.acoes.som : 'arquivo' );
	campos.somArquivo = $( '<input type="url" class="atalaia-campo" placeholder="https://upload.wikimedia.org/…">' )
		.attr( 'data-campo', 'somArquivo' ).val( SONS[ base.acoes.som ] ? '' : base.acoes.som );
	linha( atalaia.msg( 'filtros-acao-som' ), $( '<span class="atalaia-filtro-som"></span>' ).append(
		campos.som,
		$( '<button type="button" class="atalaia-botao-texto"></button>' ).append( atalaia.icone( 'som' ),
			el( 'span', '', atalaia.msg( 'filtros-ouvir' ) ) ).on( 'click', function () {
			tocar( campos.som.val() === 'arquivo' ? campos.somArquivo.val().trim() : campos.som.val() );
		} ) ) );
	linha( atalaia.msg( 'filtros-som-endereco' ), campos.somArquivo ).toggle( campos.som.val() === 'arquivo' ).addClass( 'atalaia-filtro-som-arquivo' );
	campos.som.on( 'change', function () {
		$form.find( '.atalaia-filtro-som-arquivo' ).toggle( campos.som.val() === 'arquivo' );
	} );
	check( 'notificar', atalaia.msg( 'filtros-acao-notificar-dica' ), base.acoes.notificar );

	if ( app && app.atual ) {
		el( 'div', 'atalaia-filtro-teste' ).append(
			$( '<button type="button" class="atalaia-botao-texto"></button>' ).text( atalaia.msg( 'filtros-testar' ) ).on( 'click', function () {
				var r = ler(),
					item = app.atual;

				if ( !mostrarErros( r ) ) {
					return;
				}
				$teste.text( atalaia.msg( 'core-carregando' ) ).attr( 'class', 'atalaia-filtro-teste-resultado' );
				testar( r, item ).then( function ( ok ) {
					$teste.text( atalaia.msg( ok ? 'filtros-testar-casou' : 'filtros-testar-nao-casou', item.pagina ) )
						.attr( 'class', 'atalaia-filtro-teste-resultado ' + ( ok ? 'atalaia-filtro-casou' : 'atalaia-suave' ) );
				} );
			} ),
			$teste
		).appendTo( $form );
	}

	$dlg = atalaia.dialogo( {
		title: atalaia.msg( novo ? 'filtros-editor-novo' : 'filtros-editor-titulo', base.nome ),
		width: 620,
		content: $form,
		buttons: [
			{ text: atalaia.msg( 'core-ok' ), 'class': 'ui-priority-primary ui-button-blue', click: function () {
				var r = ler();

				if ( mostrarErros( r ) ) {
					atalaia.fechar( $dlg );
					pronto( r );
				} else {
					atalaia.ajustarDialogo( $dlg );
				}
			} },
			{ text: atalaia.msg( 'core-cancelar' ), click: function () {
				atalaia.fechar( $dlg );
			} }
		]
	} );
	return $dlg;
}

/**
 * Diálogo Filtros: a sua lista (editável; nada é gravado até Salvar), as listas que
 * você segue (cada filtro pode ser desligado só para você) e as opções gerais.
 * @param {Object} app A tela
 */
function dialogo( app ) {
	var minha = fontePropria(),
		rascunho = minha ? minha.filtros.map( copia ) : [],
		mudouLista = false,
		desligados = ( cfg().desligados || [] ).slice(),
		$form = el( 'div', 'atalaia-preferencias atalaia-filtros' ),
		$geral = el( 'div', 'atalaia-filtros-geral' ),
		$listas = el( 'div', 'atalaia-filtros-listas' ),
		$ativo = $( '<input type="checkbox">' ).prop( 'checked', cfg().ativo !== false ),
		$volume = $( '<input type="range" min="0" max="1" step="0.05" class="atalaia-filtros-volume">' ).val( Number( cfg().volume ) || 0.5 ),
		$paginas = $( '<textarea class="atalaia-campo" rows="2" spellcheck="false"></textarea>' ).val( ( cfg().paginas || [] ).join( '\n' ) ),
		$dlg;

	function linhaFiltro( f, i, editavel ) {
		var desligado = desligados.indexOf( f.chave ) !== -1,
			n = acertos( f.chave ),
			$li = el( 'li', 'atalaia-filtro' + ( f.erros.length ? ' atalaia-filtro-com-erro' : '' ) ).attr( 'data-chave', f.chave ),
			$liga = $( '<input type="checkbox">' ).attr( 'title', atalaia.msg( 'filtros-ligar' ) )
				.prop( 'checked', editavel ? f.ativo : f.ativo && !desligado ).prop( 'disabled', !editavel && !f.ativo ),
			$info = el( 'span', 'atalaia-filtro-info' ).append( el( 'b', 'atalaia-filtro-nome', f.nome ) ),
			$cab = el( 'div', 'atalaia-filtro-cab' ).append( $liga, $info ),
			$botoes = el( 'span', 'atalaia-filtro-botoes' );

		$liga.on( 'change', function () {
			if ( editavel ) {
				rascunho[ i ].ativo = this.checked;
				mudouLista = true;
			} else if ( this.checked ) {
				desligados = desligados.filter( function ( k ) {
					return k !== f.chave;
				} );
			} else {
				desligados.push( f.chave );
			}
		} );
		$info.append( pilulasAcoes( f ) );
		if ( n ) {
			$info.append( el( 'span', 'atalaia-suave atalaia-filtro-acertos', atalaia.msg( 'filtros-acertos', n ) ) );
		}
		function botao( icone, rotulo, fn ) {
			return atalaia.pressionavel( $( '<span class="atalaia-botao-topo"></span>' ).attr( { title: rotulo, 'aria-label': rotulo } )
				.append( atalaia.icone( icone ) ), fn ).appendTo( $botoes );
		}
		if ( editavel ) {
			botao( 'editar', atalaia.msg( 'filtros-editar' ), function () {
				editor( rascunho[ i ], app, function ( novo ) {
					rascunho[ i ] = novo;
					mudouLista = true;
					render();
				} );
			} ).addClass( 'atalaia-filtro-editar' );
			botao( 'subir', atalaia.msg( 'filtros-subir' ), function () {
				if ( i > 0 ) {
					rascunho.splice( i - 1, 0, rascunho.splice( i, 1 )[ 0 ] );
					mudouLista = true;
					render();
				}
			} );
			botao( 'descer', atalaia.msg( 'filtros-descer' ), function () {
				if ( i < rascunho.length - 1 ) {
					rascunho.splice( i + 1, 0, rascunho.splice( i, 1 )[ 0 ] );
					mudouLista = true;
					render();
				}
			} );
			botao( 'fechar', atalaia.msg( 'filtros-excluir' ), function () {
				rascunho.splice( i, 1 );
				mudouLista = true;
				render();
			} ).addClass( 'atalaia-filtro-excluir' );
		} else if ( minha ) {
			botao( 'adicionar', atalaia.msg( 'filtros-copiar' ), function () {
				var c = copia( f );

				c.origem = minha.pagina;
				c.chave = c.origem + '#' + c.id;
				rascunho.push( c );
				mudouLista = true;
				render();
				atalaia.avisar( atalaia.msg( 'filtros-copiado', f.nome ) );
			} );
		}
		$cab.append( $botoes );
		$li.append( $cab, el( 'div', 'atalaia-filtro-condicoes atalaia-suave', descreverCondicoes( f ) ) );
		f.erros.forEach( function ( e ) {
			el( 'div', 'atalaia-erro', e ).appendTo( $li );
		} );
		return $li;
	}

	function cabecalhoFonte( fonte ) {
		var $h = el( 'h3', 'atalaia-secao atalaia-filtros-fonte' );

		if ( fonte.pagina ) {
			$h.append(
				document.createTextNode( atalaia.msg( fonte.propria ? 'filtros-sua-lista' : 'filtros-lista-de' ) + ' ' ),
				$( '<a target="_blank" rel="noopener"></a>' ).attr( 'href', mw.util.getUrl( fonte.pagina ) ).text( fonte.pagina )
			);
		} else {
			$h.text( atalaia.msg( 'filtros-lista-config' ) );
		}
		return $h;
	}

	function render() {
		$listas.empty();
		if ( minha ) {
			$listas.append( cabecalhoFonte( minha ) );
			if ( minha.erro ) {
				el( 'p', 'atalaia-erro', atalaia.msg( 'filtros-erro-pagina', minha.erro ) ).appendTo( $listas );
			}
			if ( !rascunho.length ) {
				el( 'p', 'atalaia-dica', atalaia.msg( 'filtros-vazio' ) ).appendTo( $listas );
			}
			el( 'ol', 'atalaia-filtros-lista' ).append( rascunho.map( function ( f, i ) {
				return linhaFiltro( f, i, true );
			} ) ).appendTo( $listas );
			el( 'div', 'atalaia-filtros-botoes' ).append(
				$( '<button type="button" class="atalaia-botao-texto atalaia-filtros-novo"></button>' ).append( atalaia.icone( 'adicionar' ),
					el( 'span', '', atalaia.msg( 'filtros-novo' ) ) ).on( 'click', function () {
					editor( null, app, function ( novo ) {
						novo.origem = minha.pagina;
						novo.chave = novo.origem + '#' + novo.id;
						rascunho.push( novo );
						mudouLista = true;
						render();
					} );
				} ),
				$( '<button type="button" class="atalaia-botao-texto atalaia-filtros-json"></button>' ).append( atalaia.icone( 'editar' ),
					el( 'span', '', atalaia.msg( 'filtros-json' ) ) ).on( 'click', editarJson )
			).appendTo( $listas );
		}
		estado.fontes.filter( function ( f ) {
			return !f.propria;
		} ).forEach( function ( fonte ) {
			$listas.append( cabecalhoFonte( fonte ) );
			if ( fonte.erro ) {
				el( 'p', 'atalaia-erro', atalaia.msg( 'filtros-erro-pagina', fonte.erro ) ).appendTo( $listas );
			} else if ( !fonte.existe ) {
				el( 'p', 'atalaia-erro', atalaia.msg( 'filtros-pagina-inexistente' ) ).appendTo( $listas );
			}
			el( 'ol', 'atalaia-filtros-lista' ).append( fonte.filtros.map( function ( f, i ) {
				return linhaFiltro( f, i, false );
			} ) ).appendTo( $listas );
		} );
		if ( $dlg ) {
			atalaia.ajustarDialogo( $dlg );
		}
	}

	/** A sua lista como JSON, para editar à mão (o mesmo texto da página) */
	function editarJson() {
		var $texto = $( '<textarea class="atalaia-campo atalaia-regex atalaia-filtros-texto" rows="18" spellcheck="false"></textarea>' )
				.val( serializar( rascunho ) ),
			$erro = el( 'p', 'atalaia-erro' ).attr( 'role', 'alert' ).hide(),
			$j = atalaia.dialogo( {
				title: atalaia.msg( 'filtros-json-titulo' ),
				width: 680,
				content: [ el( 'p', 'atalaia-dica', atalaia.msg( 'filtros-json-dica' ) ), $erro, $texto ],
				buttons: [
					{ text: atalaia.msg( 'core-ok' ), 'class': 'ui-priority-primary ui-button-blue', click: function () {
						var lista;

						try {
							lista = ler( $texto.val(), minha.pagina );
						} catch ( e ) {
							$erro.text( e.message ).show();
							return;
						}
						rascunho = lista;
						mudouLista = true;
						atalaia.fechar( $j );
						render();
					} },
					{ text: atalaia.msg( 'core-cancelar' ), click: function () {
						atalaia.fechar( $j );
					} }
				]
			} );
	}

	function salvarTudo() {
		var paginas = $paginas.val().split( '\n' ).map( function ( p ) {
				return p.trim();
			} ).filter( Boolean ),
			mudancas = {},
			recarregar = JSON.stringify( paginas ) !== JSON.stringify( cfg().paginas || [] ),
			espera = [];

		if ( $ativo.prop( 'checked' ) !== ( cfg().ativo !== false ) ) {
			mudancas[ 'filtros.ativo' ] = $ativo.prop( 'checked' );
		}
		if ( Number( $volume.val() ) !== ( Number( cfg().volume ) || 0.5 ) ) {
			mudancas[ 'filtros.volume' ] = Number( $volume.val() );
		}
		if ( recarregar ) {
			mudancas[ 'filtros.paginas' ] = paginas;
		}
		if ( JSON.stringify( desligados ) !== JSON.stringify( cfg().desligados || [] ) ) {
			mudancas[ 'filtros.desligados' ] = desligados;
		}
		atalaia.fechar( $dlg );
		if ( Object.keys( mudancas ).length ) {
			espera.push( atalaia.salvarPreferencias( mudancas ) );
		}
		if ( mudouLista && minha ) {
			espera.push( salvar( rascunho ) );
		}
		if ( !espera.length ) {
			return;
		}
		$.when.apply( $, espera ).then( function () {
			atalaia.avisar( atalaia.msg( 'filtros-salvos' ) );
		}, function ( c, d ) {
			atalaia.avisar( atalaia.msg( 'interface-erro-salvar', atalaia.erro( c, d ) ), 'error' );
		} );
		if ( recarregar ) {
			carregar().always( function () {
				app.reaplicarFiltros();
			} );
		} else {
			app.reaplicarFiltros();
		}
	}

	$geral.append(
		$( '<label class="atalaia-check"></label>' ).append( $ativo, document.createTextNode( ' ' + atalaia.msg( 'filtros-usar' ) ) ),
		$( '<label class="atalaia-linha"></label>' ).append( $( '<span></span>' ).text( atalaia.msg( 'filtros-volume' ) ),
			$( '<span class="atalaia-filtro-som"></span>' ).append( $volume,
				$( '<button type="button" class="atalaia-botao-texto"></button>' ).append( atalaia.icone( 'som' ),
					el( 'span', '', atalaia.msg( 'filtros-ouvir' ) ) ).on( 'click', function () {
					var antes = cfg().volume;

					atalaia.config.filtros.volume = Number( $volume.val() );
					tocar( 'bipe' );
					atalaia.config.filtros.volume = antes;
				} ) ) ),
		$( '<label class="atalaia-linha"></label>' ).attr( 'title', atalaia.msg( 'filtros-seguir-dica' ) )
			.append( $( '<span></span>' ).text( atalaia.msg( 'filtros-seguir' ) ), $paginas )
	);
	$form.append( el( 'p', 'atalaia-dica', atalaia.msg( 'filtros-dica' ) ), $listas,
		el( 'h3', 'atalaia-secao', atalaia.msg( 'filtros-secao-geral' ) ), $geral );
	if ( !minha ) {
		el( 'p', 'atalaia-dica', atalaia.msg( 'filtros-sem-login' ) ).prependTo( $form );
	}
	render();
	$dlg = atalaia.dialogo( {
		title: atalaia.msg( 'filtros-titulo' ),
		width: 680,
		content: $form,
		buttons: [
			{ text: atalaia.msg( 'core-salvar' ), 'class': 'ui-priority-primary ui-button-blue', click: salvarTudo },
			{ text: atalaia.msg( 'core-cancelar' ), click: function () {
				atalaia.fechar( $dlg );
			} }
		]
	} );
	return $dlg;
}

atalaia.filtros = {
	CAMPOS: CAMPOS,
	CONTEUDO: CONTEUDO,
	CORES: CORES,
	SONS: SONS,
	normalizar: normalizar,
	precisaTexto: precisaTexto,
	ler: ler,
	paraGravar: paraGravar,
	serializar: serializar,
	textos: textos,
	avaliar: avaliar,
	verificar: verificar,
	marcar: marcar,
	completar: completar,
	contar: contar,
	acertos: acertos,
	alertar: alertar,
	tocar: tocar,
	propria: propria,
	todos: todos,
	ativos: ativos,
	carregar: carregar,
	salvar: salvar,
	fontePropria: fontePropria,
	testar: testar,
	editor: editor,
	dialogo: dialogo,
	estado: estado
};

}( window.atalaia ) );
