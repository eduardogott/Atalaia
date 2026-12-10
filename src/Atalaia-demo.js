/**
 * Atalaia — modo de demonstração
 *
 * Uma wiki de mentira, em memória, para experimentar e treinar sem tocar na wiki de
 * verdade: edições de exemplo chegam às filas aos poucos (vandalismo, testes,
 * branqueamento, spam, página nova, boas edições), com usuários que já têm avisos,
 * bloqueios, edições revertidas e bloqueios em outras wikis. As ações (reverter,
 * avisar, bloquear, propor ER…) "gravam" nessa wiki de mentira: o nível dos avisos
 * sobe, o histórico da página muda e a sessão registra tudo.
 *
 * Liga com ?atalaiademo=1 na página do Atalaia (também sem login) ou com
 * window.atalaiaConfig = { demo: true }. Nada sai para a rede, nem as preferências.
 */
( function ( atalaia ) {
'use strict';

var MIN = 6e4,
	HORA = 36e5,
	DIA = 864e5,
	EU = 'Patrulheiro (demonstração)',
	inicio = Date.now(),
	proximaRev = 50000,
	proximoRc = 90000,
	eventos = [],
	paginas = {},
	usuarios = {},
	perfis = {},
	geradas = 0;

/* ================================================================== *
 * Dados de exemplo
 * ================================================================== */

var TEXTOS = {
	Brasil: [
		'O \'\'\'Brasil\'\'\', oficialmente \'\'\'República Federativa do Brasil\'\'\', é o maior país da América do Sul e da América Latina.',
		'',
		'== Etimologia ==',
		'O nome \'\'Brasil\'\' vem do pau-brasil, árvore abundante no litoral na época da chegada dos portugueses.',
		'',
		'== História ==',
		'Os primeiros habitantes chegaram ao território há pelo menos 12 mil anos.<ref>{{citar livro|título=Pré-história do Brasil}}</ref>',
		'Em 1500, a esquadra de Pedro Álvares Cabral chegou ao litoral da Bahia.'
	],
	'Fotossíntese': [
		'A \'\'\'fotossíntese\'\'\' é o processo pelo qual plantas, algas e algumas bactérias convertem energia luminosa em energia química.',
		'',
		'== Etapas ==',
		'A fase clara ocorre nos tilacoides e produz ATP e NADPH.',
		'A fase escura, ou ciclo de Calvin, ocorre no estroma e fixa o carbono.'
	],
	'Pelé': [
		'\'\'\'Edson Arantes do Nascimento\'\'\', conhecido como \'\'\'Pelé\'\'\', foi um futebolista brasileiro, considerado um dos maiores de todos os tempos.',
		'',
		'== Carreira ==',
		'Estreou no Santos em 1956 e conquistou três Copas do Mundo pela seleção brasileira.'
	],
	'Machado de Assis': [
		'\'\'\'Joaquim Maria Machado de Assis\'\'\' foi um escritor brasileiro, fundador da Academia Brasileira de Letras.',
		'',
		'== Obras ==',
		'Entre os seus romances estão \'\'Memórias Póstumas de Brás Cubas\'\' e \'\'Dom Casmurro\'\'.'
	],
	Lisboa: [
		'\'\'\'Lisboa\'\'\' é a capital e a maior cidade de Portugal.',
		'',
		'== Geografia ==',
		'A cidade situa-se na margem norte do estuário do rio Tejo.',
		'',
		'== Clima ==',
		'Tem clima mediterrânico, com verões quentes e secos e invernos amenos e chuvosos.'
	],
	Futebol: [
		'O \'\'\'futebol\'\'\' é um esporte de equipe disputado entre dois times de onze jogadores.',
		'',
		'== Regras ==',
		'As regras são definidas pela International Football Association Board.',
		'',
		'== Ligações externas ==',
		'* [https://www.fifa.com Sítio oficial da FIFA]'
	],
	'Revolução Francesa': [
		'A \'\'\'Revolução Francesa\'\'\' foi um período de mudanças políticas e sociais na França, entre 1789 e 1799.',
		'',
		'== Causas ==',
		'A crise financeira do Estado e as desigualdades do Antigo Regime estão entre as principais causas.'
	],
	'Rio de Janeiro': [
		'O \'\'\'Rio de Janeiro\'\'\' é um município brasileiro, capital do estado homônimo.',
		'',
		'== Turismo ==',
		'Entre os pontos turísticos estão o Cristo Redentor e o Pão de Açucar.'
	]
};

/* Usuários de exemplo: { editcount, registration (dias atrás), groups, talk (avisos), perfil } */
var USUARIOS = {
	Zoeira123: { editcount: 14, dias: 9, groups: [ '*', 'user' ], avisos: [ [ 'vandalismo', 1, 5 ], [ 'vandalismo', 2, 2 ] ],
		perfil: { bloqueios: [ 40 ], revertidas: 0.6, filtros: 2 } },
	TesteDoBairro: { editcount: 21, dias: 12, groups: [ '*', 'user' ], avisos: [ [ 'teste', 1, 6 ], [ 'vandalismo', 2, 2 ], [ 'vandalismo', 3, 0.2 ] ],
		perfil: { revertidas: 0.8, filtros: 4 } },
	'Joaozinho.2010': { editcount: 4, dias: 3, groups: [ '*', 'user' ], perfil: { revertidas: 0.1 } },
	LuaNova88: { editcount: 2, dias: 0, groups: [ '*', 'user' ], perfil: {} },
	NovatoBR: { editcount: 3, dias: 1, groups: [ '*', 'user' ], perfil: { revertidas: 0.34 } },
	SpamLinks2026: { editcount: 6, dias: 2, groups: [ '*', 'user' ], avisos: [ [ 'spam', 1, 1 ] ],
		perfil: { filtros: 3, outrasWikis: [ [ 'enwiki', 'https://en.wikipedia.org', 'Spam-only account' ], [ 'eswiki', 'https://es.wikipedia.org', 'Spam' ] ] } },
	'Banda.oficial': { editcount: 1, dias: 0, groups: [ '*', 'user' ], perfil: {} },
	Veterana: { editcount: 18432, dias: 4300, groups: [ '*', 'user', 'autoconfirmed', 'extendedconfirmed', 'autoreviewer' ], perfil: {} },
	Corretor: { editcount: 950, dias: 900, groups: [ '*', 'user', 'autoconfirmed', 'extendedconfirmed' ], perfil: {} }
};

/*
 * Cenários, na ordem em que chegam. mudar( linhas ) devolve o texto novo.
 * ores: [ dano, boa-fé ]
 */
var CENARIOS = [
	{ pagina: 'Brasil', usuario: 'Zoeira123', ores: [ 0.93, 0.12 ], comentario: '',
		mudar: function ( l ) {
			l[ 0 ] = l[ 0 ].replace( 'República Federativa do Brasil', 'LOL KKKKKKK' );
			return l;
		} },
	{ pagina: 'Fotossíntese', usuario: 'TesteDoBairro', ores: [ 0.98, 0.04 ], tags: [ 'mw-replace' ], comentario: '',
		mudar: function () {
			return [ 'aaaaaaaaaaaaaaaaaaaaaaaaa' ];
		} },
	{ pagina: 'Pelé', usuario: 'NovatoBR', ores: [ 0.61, 0.72 ], comentario: 'teste',
		mudar: function ( l ) {
			return l.concat( [ '', 'oi teste teste 123' ] );
		} },
	{ pagina: 'Machado de Assis', usuario: 'Veterana', ores: [ 0.02, 0.99 ], comentario: 'Acrescentando fonte',
		mudar: function ( l ) {
			l[ 3 ] += ' O primeiro foi publicado em 1881.<ref>{{citar livro|título=Machado de Assis: vida e obra|ano=2008}}</ref>';
			return l;
		} },
	{ pagina: 'Lisboa', usuario: 'LuaNova88', ores: [ 0.71, 0.38 ], comentario: '',
		mudar: function ( l ) {
			return l.slice( 0, 4 );
		} },
	{ pagina: 'Futebol', usuario: 'SpamLinks2026', ores: [ 0.77, 0.31 ], comentario: 'link útil',
		mudar: function ( l ) {
			return l.concat( [ '* [https://apostas-faceis.example Ganhe dinheiro com apostas de futebol!!!]' ] );
		} },
	{ pagina: 'Banda Os Incríveis do Bairro', usuario: 'Banda.oficial', ores: [ 0.58, 0.55 ], nova: true, comentario: 'Criou a página',
		mudar: function () {
			return [ 'A banda \'\'\'Os Incríveis do Bairro\'\'\' é a MELHOR banda de rock do bairro!!!', '',
				'Sigam a gente nas redes sociais e venham no show de sábado.' ];
		} },
	{ pagina: 'Revolução Francesa', usuario: 'Joaozinho.2010', ores: [ 0.84, 0.22 ], comentario: '',
		mudar: function ( l ) {
			l[ 3 ] += ' O professor de história é muito chato.';
			return l;
		} },
	{ pagina: 'Rio de Janeiro', usuario: 'Corretor', ores: [ 0.03, 0.98 ], comentario: 'Correção ortográfica', menor: true,
		mudar: function ( l ) {
			l[ 3 ] = l[ 3 ].replace( 'Açucar', 'Açúcar' );
			return l;
		} },
	{ pagina: 'Brasil', usuario: 'Zoeira123', ores: [ 0.9, 0.15 ], comentario: '',
		mudar: function ( l ) {
			l.push( 'MEU AMIGO JOÃO É O MAIOR' );
			return l;
		} }
];

/*
 * Filtros de edições de exemplo (Atalaia-filtros.js), na página de filtros de quem
 * experimenta: um destaca e fixa os sites de apostas, com som; outro destaca a
 * gritaria em maiúsculas; o último oculta as correções ortográficas.
 */
var FILTROS = { filtros: [
	{ id: 'apostas', nome: 'Sites de apostas', adicionado: 'https?://[^\\s\\]]*(aposta|bet|casino|cassino)',
		acoes: { destacar: 'vermelho', fixar: true, som: 'bipe', notificar: true } },
	{ id: 'maiusculas', nome: 'Gritaria', adicionado: '\\b[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{3,}(\\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}){2,}', maiusculas: true,
		dominios: [ 0 ], acoes: { destacar: 'laranja' } },
	{ id: 'ortografia', nome: 'Correções ortográficas', resumo: '^corre(ção|ções) ortográfica', isentos: [ 'sysop' ],
		acoes: { ocultar: true } }
] };

/* ================================================================== *
 * Wiki em memória
 * ================================================================== */

function iso( t ) {
	return new Date( t ).toISOString().replace( /\.\d{3}Z$/, 'Z' );
}

function texto( linhas ) {
	return linhas.join( '\n' );
}

function bytes( s ) {
	return unescape( encodeURIComponent( s ) ).length;
}

function nsDe( titulo ) {
	var m = /^([^:]+):/.exec( titulo ),
		nomes = mw.config.get( 'wgFormattedNamespaces' ) || {},
		achado = 0;

	if ( m ) {
		Object.keys( nomes ).forEach( function ( n ) {
			if ( nomes[ n ] === m[ 1 ] ) {
				achado = Number( n );
			}
		} );
	}
	return achado;
}

/** Grava uma revisão nova (a mais nova fica no início da lista) */
function gravar( titulo, conteudo, usuario, comentario, tags, horario ) {
	var p = paginas[ titulo ] || ( paginas[ titulo ] = { titulo: titulo, revs: [] } ),
		rev = {
			revid: ++proximaRev,
			parentid: p.revs[ 0 ] ? p.revs[ 0 ].revid : 0,
			user: usuario,
			timestamp: iso( horario || Date.now() ),
			size: bytes( conteudo ),
			comment: comentario || '',
			tags: tags || [],
			content: conteudo
		};

	p.revs.unshift( rev );
	return rev;
}

function revisao( revid ) {
	var achada = null;

	Object.keys( paginas ).some( function ( t ) {
		return paginas[ t ].revs.some( function ( r ) {
			if ( r.revid === revid ) {
				achada = { rev: r, titulo: t };
				return true;
			}
			return false;
		} );
	} );
	return achada;
}

function discussaoDe( u ) {
	return ( mw.config.get( 'wgFormattedNamespaces' ) || {} )[ 3 ] + ':' + u;
}

function preparar() {
	var t0 = inicio - 30 * DIA;

	Object.keys( TEXTOS ).forEach( function ( titulo, i ) {
		var l = TEXTOS[ titulo ];

		gravar( titulo, texto( l.slice( 0, Math.max( 1, l.length - 2 ) ) ), 'Wikipedista', 'Criou a página', [], t0 + i * HORA );
		gravar( titulo, texto( l ), 'Veterana', 'Expansão', [], t0 + 10 * DIA + i * HORA );
	} );
	// Uma reversão antiga no Brasil, para o bloco Página
	gravar( 'Brasil', texto( TEXTOS.Brasil ).replace( 'maior país', 'pior país' ), 'TesteDoBairro', '', [], inicio - 2 * DIA );
	gravar( 'Brasil', texto( TEXTOS.Brasil ), 'Veterana', 'Revertidas edições de TesteDoBairro', [ 'mw-rollback' ], inicio - 2 * DIA + 10 * MIN );

	Object.keys( USUARIOS ).forEach( function ( nome ) {
		var u = USUARIOS[ nome ],
			corpo = [];

		usuarios[ nome ] = u;
		( u.avisos || [] ).forEach( function ( a ) {
			var item = atalaia.avisos.item( a[ 0 ] ),
				quando = inicio - a[ 2 ] * DIA,
				d = iso( quando ).slice( 0, 10 );

			corpo.push( '== ' + item.label + ' ==\n{{' + item.levels[ a[ 1 ] ].split( '|' )[ 0 ] + '}} ' +
				atalaia.avisos.marca( item, a[ 1 ], d ) );
			gravar( discussaoDe( nome ), corpo.join( '\n\n' ), 'Patrulheira', atalaia.avisos.resumo( item, a[ 1 ] ), [], quando );
		} );
		perfis[ nome ] = $.extend( { bloqueado: false }, u.perfil );
	} );
	if ( atalaia.filtros && atalaia.filtros.propria() ) {
		gravar( atalaia.filtros.propria(), JSON.stringify( FILTROS, null, '\t' ), EU, 'Filtros de exemplo', [], inicio - DIA );
	}

	gravar( 'Wikipédia:Pedidos/Notificações de vandalismo/Padrão',
		'<includeonly>=== [[Special:Contributions/Nome ou IP|Nome ou IP]] ===\n* Razão ~~' + '~~</includeonly>', 'Wikipedista', '', [], t0 );
}

/** Edições que já deveriam ter chegado: 5 logo de início e mais uma a cada 6 segundos */
function gerarAte( agora ) {
	var devidas = 5 + Math.floor( Math.max( 0, agora - inicio ) / 6000 ),
		c, p, antes, rev, u, depois;

	while ( geradas < devidas ) {
		c = CENARIOS[ geradas % CENARIOS.length ];
		p = paginas[ c.pagina ];
		antes = p && p.revs[ 0 ];
		depois = texto( c.mudar( antes ? antes.content.split( '\n' ) : [] ) );
		rev = gravar( c.pagina, depois, c.usuario, c.comentario, c.tags || [], Math.min( agora, inicio + geradas * 6000 ) );
		u = usuarios[ c.usuario ] || {};
		eventos.push( {
			type: !antes ? 'new' : 'edit',
			ns: nsDe( c.pagina ),
			title: c.pagina,
			pageid: 1,
			rcid: ++proximoRc,
			revid: rev.revid,
			old_revid: antes ? antes.revid : 0,
			user: c.usuario,
			anon: !!( u.ip || u.temp ),
			minor: !!c.menor,
			oldlen: antes ? antes.size : 0,
			newlen: rev.size,
			timestamp: rev.timestamp,
			comment: c.comentario,
			parsedcomment: $( '<span>' ).text( c.comentario ).html(),
			tags: c.tags || [],
			unpatrolled: true,
			oresscores: { damaging: { 'true': c.ores[ 0 ] }, goodfaith: { 'true': c.ores[ 1 ] } }
		} );
		geradas++;
	}
}

/* ================================================================== *
 * Diff (lado a lado e unificado)
 * ================================================================== */

function esc( s ) {
	return $( '<span>' ).text( s ).html();
}

/** Destaca o trecho que mudou entre duas linhas (prefixo e sufixo comuns) */
function realce( a, b ) {
	var i = 0,
		j = 0;

	while ( i < a.length && i < b.length && a[ i ] === b[ i ] ) {
		i++;
	}
	while ( j < a.length - i && j < b.length - i && a[ a.length - 1 - j ] === b[ b.length - 1 - j ] ) {
		j++;
	}
	// Até o limite das palavras: realça "antigo" → "novo", não "antig" → "nov"
	while ( i > 0 && !/\s/.test( a[ i - 1 ] ) ) {
		i--;
	}
	while ( j > 0 && !/\s/.test( a[ a.length - j ] ) ) {
		j--;
	}
	return [
		esc( a.slice( 0, i ) ) + ( a.length - i - j > 0 ? '<del class="diffchange diffchange-inline">' + esc( a.slice( i, a.length - j ) ) + '</del>' : '' ) + esc( a.slice( a.length - j ) ),
		esc( b.slice( 0, i ) ) + ( b.length - i - j > 0 ? '<ins class="diffchange diffchange-inline">' + esc( b.slice( i, b.length - j ) ) + '</ins>' : '' ) + esc( b.slice( b.length - j ) )
	];
}

/** Diferença por linhas (maior subsequência comum): [ [ tipo, linhaA, linhaB, nA, nB ] ] */
function difLinhas( a, b ) {
	var n = a.length,
		m = b.length,
		t = [],
		i, j, res = [];

	for ( i = 0; i <= n; i++ ) {
		t.push( new Array( m + 1 ).fill( 0 ) );
	}
	for ( i = n - 1; i >= 0; i-- ) {
		for ( j = m - 1; j >= 0; j-- ) {
			t[ i ][ j ] = a[ i ] === b[ j ] ? t[ i + 1 ][ j + 1 ] + 1 : Math.max( t[ i + 1 ][ j ], t[ i ][ j + 1 ] );
		}
	}
	i = 0;
	j = 0;
	while ( i < n || j < m ) {
		if ( i < n && j < m && a[ i ] === b[ j ] ) {
			res.push( [ '=', a[ i ], b[ j ], i + 1, j + 1 ] );
			i++;
			j++;
		} else if ( i < n && ( j >= m || t[ i + 1 ][ j ] >= t[ i ][ j + 1 ] ) ) {
			// Remoções antes das inclusões: uma linha trocada fica como "- antiga / + nova"
			res.push( [ '-', a[ i ], null, i + 1, j + 1 ] );
			i++;
		} else {
			res.push( [ '+', null, b[ j ], i + 1, j + 1 ] );
			j++;
		}
	}
	return res;
}

function corpoDiff( de, para, unificado ) {
	var ops = difLinhas( de.split( '\n' ), para.split( '\n' ) ),
		html = [],
		k = 0,
		op, nxt, par;

	function marca( s ) {
		return '<td class="diff-marker" data-marker="' + s + '"></td>';
	}
	while ( k < ops.length ) {
		op = ops[ k ];
		nxt = ops[ k + 1 ];
		if ( op[ 0 ] === '=' ) {
			k++;
			continue;
		}
		// Cabeçalho "Linha N" só no começo de cada trecho alterado
		if ( !k || ops[ k - 1 ][ 0 ] === '=' ) {
			html.push( unificado ? '<tr><td colspan="2" class="diff-lineno">Linha ' + op[ 3 ] + ':</td></tr>' :
				'<tr><td colspan="2" class="diff-lineno">Linha ' + op[ 3 ] + ':</td><td colspan="2" class="diff-lineno">Linha ' + op[ 4 ] + ':</td></tr>' );
		}
		// Linha trocada (removida + acrescentada): realce do trecho
		if ( op[ 0 ] === '-' && nxt && nxt[ 0 ] === '+' ) {
			par = realce( op[ 1 ], nxt[ 2 ] );
			html.push( unificado ?
				'<tr>' + marca( '−' ) + '<td class="mw-diff-inline-deleted"><div>' + par[ 0 ] + '</div></td></tr><tr>' + marca( '+' ) +
					'<td class="mw-diff-inline-added"><div>' + par[ 1 ] + '</div></td></tr>' :
				'<tr>' + marca( '−' ) + '<td class="diff-deletedline diff-side-deleted"><div>' + par[ 0 ] + '</div></td>' + marca( '+' ) +
					'<td class="diff-addedline diff-side-added"><div>' + par[ 1 ] + '</div></td></tr>' );
			k += 2;
			continue;
		}
		if ( op[ 0 ] === '-' ) {
			html.push( unificado ? '<tr>' + marca( '−' ) + '<td class="mw-diff-inline-deleted"><div><del>' + esc( op[ 1 ] ) + '</del></div></td></tr>' :
				'<tr>' + marca( '−' ) + '<td class="diff-deletedline diff-side-deleted"><div><del class="diffchange">' + esc( op[ 1 ] ) + '</del></div></td><td colspan="2" class="diff-empty"></td></tr>' );
		} else {
			html.push( unificado ? '<tr>' + marca( '+' ) + '<td class="mw-diff-inline-added"><div><ins>' + esc( op[ 2 ] ) + '</ins></div></td></tr>' :
				'<tr><td colspan="2" class="diff-empty"></td>' + marca( '+' ) + '<td class="diff-addedline diff-side-added"><div><ins class="diffchange">' + esc( op[ 2 ] ) + '</ins></div></td></tr>' );
		}
		k++;
	}
	return html.join( '' );
}

/* ================================================================== *
 * API de mentira
 * ================================================================== */

function paginaApi( titulo, params ) {
	var p = paginas[ titulo ],
		revs, limite, res;

	if ( !p || !p.revs.length ) {
		return { title: titulo, missing: true };
	}
	revs = p.revs.slice();
	if ( params.rvdir === 'newer' ) {
		revs.reverse();
	}
	limite = Number( params.rvlimit ) || 1;
	res = { title: titulo, ns: nsDe( titulo ), pageid: 1, revisions: revs.slice( 0, limite ).map( function ( r ) {
		var o = { revid: r.revid, parentid: r.parentid, user: r.user, timestamp: r.timestamp, size: r.size, comment: r.comment, tags: r.tags };

		if ( /content/.test( params.rvprop || '' ) ) {
			o.slots = { main: { content: r.content } };
		}
		return o;
	} ) };
	if ( /info/.test( params.prop || '' ) ) {
		res.protection = [];
		res.watchers = 40 + titulo.length * 7;
		res.redirect = false;
	}
	return res;
}

function perfilApi( params ) {
	var nome = params.bkusers || params.ucuser,
		pf = perfis[ nome ] || {},
		u = usuarios[ nome ] || {},
		contribs = [],
		n = 0,
		q = {};

	Object.keys( paginas ).forEach( function ( t ) {
		paginas[ t ].revs.forEach( function ( r ) {
			if ( r.user === nome ) {
				contribs.push( { revid: r.revid, title: t, timestamp: r.timestamp, sizediff: 0, tags: r.tags } );
			}
		} );
	} );
	// Completa as contribuições antigas até a fração de revertidas do perfil
	for ( n = contribs.length; n < 10; n++ ) {
		contribs.push( { revid: 1000 + n, title: [ 'Futebol', 'Lisboa', 'Pelé', 'Brasil' ][ n % 4 ], timestamp: iso( inicio - ( n + 1 ) * DIA ),
			sizediff: n % 2 ? -40 : 120, tags: n < Math.round( ( pf.revertidas || 0 ) * 10 ) ? [ 'mw-reverted' ] : [] } );
	}
	q.blocks = pf.bloqueado ? [ { id: 1, by: EU, timestamp: iso( Date.now() ), expiry: iso( Date.now() + DIA ), reason: 'Vandalismo' } ] : [];
	q.logevents = ( pf.bloqueios || [] ).map( function ( d ) {
		return { type: 'block', action: 'block', user: 'Administradora', timestamp: iso( inicio - d * DIA ), comment: 'Vandalismo', params: { duration: '31 hours' } };
	} ).concat( pf.bloqueado ? [ { type: 'block', action: 'block', user: EU, timestamp: iso( Date.now() ), comment: 'Vandalismo', params: { duration: pf.duracao || '' } } ] : [] ).reverse();
	q.usercontribs = contribs.sort( function ( a, b ) {
		return b.timestamp.localeCompare( a.timestamp );
	} );
	if ( /users/.test( params.list ) ) {
		q.users = [ { name: params.ususers, editcount: u.editcount || 0, registration: iso( inicio - ( u.dias || 0 ) * DIA - HORA ), groups: u.groups || [ '*' ] } ];
	}
	return { query: q };
}

function get( params ) {
	var q = {},
		agora = Date.now(),
		desde, lista, titulos;

	gerarAte( agora );

	if ( params.list === 'recentchanges' || params.list === 'watchlist' ) {
		desde = params.rcend || params.wlend || null;
		lista = eventos.filter( function ( e ) {
			return ( !desde || e.timestamp >= desde ) &&
				( !/^new$/.test( params.rctype || params.wltype || '' ) || e.type === 'new' );
		} ).slice().reverse();
		q[ params.list ] = lista;
		return { query: q };
	}
	if ( /blocks/.test( params.list || '' ) ) {
		return perfilApi( params );
	}
	if ( params.list === 'users' ) {
		return { query: { users: String( params.ususers ).split( '|' ).map( function ( n ) {
			var u = usuarios[ n ] || {};

			return { name: n, editcount: u.editcount || 0, registration: iso( inicio - ( u.dias || 0 ) * DIA - HORA ), groups: u.groups || [ '*', 'user' ] };
		} ) } };
	}
	if ( params.list === 'abuselog' ) {
		lista = [];
		for ( var i = 0; i < ( ( perfis[ params.afluser ] || {} ).filtros || 0 ); i++ ) {
			lista.push( { id: i, filter: 'Vandalismo comum', title: 'Brasil', timestamp: iso( agora - ( i + 1 ) * HORA ), result: 'tag' } );
		}
		return { query: { abuselog: lista } };
	}
	if ( params.meta === 'globaluserinfo' ) {
		lista = ( ( perfis[ params.guiuser ] || {} ).outrasWikis || [] );
		return { query: { globaluserinfo: { name: params.guiuser, merged: lista.map( function ( w ) {
			return { wiki: w[ 0 ], url: w[ 1 ], blocked: { expiry: 'infinity', reason: w[ 2 ] } };
		} ) } } };
	}
	if ( params.list === 'globalblocks' ) {
		return { query: { globalblocks: [] } };
	}
	if ( params.action === 'compare' ) {
		var a = revisao( Number( params.fromrev ) ),
			b = revisao( Number( params.torev ) );

		return { compare: { body: a && b ? corpoDiff( a.rev.content, b.rev.content, params.difftype === 'inline' ) : '' } };
	}
	if ( params.revids ) {
		var r = revisao( Number( params.revids ) );

		return { query: { pages: [ r ? { title: r.titulo, revisions: [ { revid: r.rev.revid, slots: { main: { content: r.rev.content } } } ] } : { missing: true } ] } };
	}
	if ( params.titles ) {
		titulos = String( params.titles ).split( '|' );
		return { query: { pages: titulos.map( function ( t ) {
			return paginaApi( t, params );
		} ) } };
	}
	return { query: {} };
}

/** Escritas: mudam a wiki de mentira e respondem como a API */
function post( params ) {
	var p = paginas[ params.title ],
		atual = p && p.revs[ 0 ],
		alvo, rev, i, u;

	if ( params.action === 'edit' ) {
		if ( params.undo ) {
			alvo = revisao( Number( params.undoafter || 0 ) ) || ( atual && { rev: p.revs[ 1 ] } );
			rev = gravar( params.title, alvo && alvo.rev ? alvo.rev.content : '', EU, params.summary, [ 'mw-undo' ] );
		} else if ( params.appendtext !== undefined || params.prependtext !== undefined ) {
			rev = gravar( params.title, ( params.prependtext || '' ) + ( atual ? atual.content : '' ) + ( params.appendtext || '' ),
				EU, params.summary, [] );
		} else {
			rev = gravar( params.title, params.text || '', EU, params.summary, [] );
		}
		return { edit: { result: 'Success', title: params.title, newrevid: rev.revid } };
	}
	if ( params.action === 'rollback' ) {
		for ( i = 0; p && i < p.revs.length && p.revs[ i ].user === params.user; i++ ) {
			// até a última versão de outra pessoa
		}
		rev = gravar( params.title, p && p.revs[ i ] ? p.revs[ i ].content : '', EU, params.summary, [ 'mw-rollback' ] );
		return { rollback: { title: params.title, revid: rev.revid } };
	}
	if ( params.action === 'block' ) {
		u = perfis[ params.user ] || ( perfis[ params.user ] = {} );
		u.bloqueado = true;
		u.duracao = params.expiry;
		return { block: { user: params.user, expiry: params.expiry } };
	}
	return { result: 'Success', patrol: {}, thank: {} };
}

/* ================================================================== *
 * Ativação
 * ================================================================== */

atalaia.demo = {
	ativo: false,
	EU: EU,

	/** A demonstração foi pedida (?atalaiademo=1 ou atalaiaConfig.demo)? */
	pedida: function () {
		return !!atalaia.config.demo || mw.util.getParamValue( 'atalaiademo' ) === '1';
	},

	/** Troca a API pela wiki de mentira. Nada mais sai para a rede, nem as preferências. */
	ativar: function () {
		var api = atalaia.api,
			D = function ( v ) {
				return $.Deferred().resolve( v, {} ).promise();
			};

		if ( atalaia.demo.ativo ) {
			return;
		}
		atalaia.demo.ativo = true;
		preparar();
		api.get = function ( params ) {
			return D( get( params ) );
		};
		api.postWithToken = function ( tipo, params ) {
			// eslint-disable-next-line no-console
			console.log( '[Atalaia] demonstração — ' + params.action + ( params.title ? ' em "' + params.title + '"' : '' ), params );
			return D( post( params ) );
		};
		api.post = api.postWithToken;
		atalaia.salvarPreferencias = function ( mudancas ) {
			Object.keys( mudancas ).forEach( function ( c ) {
				atalaia.definir( atalaia.config, c, mudancas[ c ] );
			} );
			return $.Deferred().resolve( {} ).promise();
		};
	},

	/** Direitos na demonstração: tudo o que o Atalaia usa */
	direitos: [ 'edit', 'createpage', 'rollback', 'patrol', 'block' ],

	// Para os testes
	_diff: corpoDiff,
	_paginas: paginas,
	_eventos: eventos
};

}( window.atalaia ) );
