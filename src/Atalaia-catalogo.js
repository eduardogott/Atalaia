/**
 * Atalaia — catálogos
 *
 * - atalaia.catalogo.avisos: as mensagens para usuários de
 *   [[Wikipédia:Lista de predefinições/Mensagens para usuários]] (WP:AU): os avisos
 *   por níveis (1 = boa-fé, 2 = provável má-fé, 3 = último aviso) e os de nível
 *   único usados na patrulha. Os ids, os resumos e a marca oculta são os mesmos do
 *   Ronda (ronda.catalog.warnings), para que um aviso deixado por uma ferramenta
 *   seja reconhecido pela outra ao sugerir o nível seguinte.
 * - atalaia.catalogo.barra / atalhos: ações da barra e teclas padrão.
 * - atalaia.catalogo.blocos: blocos da coluna da direita, na ordem padrão.
 *
 * Campos de cada aviso:
 *   id, grupo, label, title, summary, match (outros textos que identificam o aviso
 *   em resumos antigos)
 *   levels { 1, 2, 3 } (avisos por níveis) ou code (nível único). Variáveis: $pagina
 *   reverter   aparece no menu "Reverter e avisar"
 *   rollback   em "Reverter e avisar", usa a reversão rápida (só para má-fé evidente)
 *   bloqueio   a predefinição aceita "b" no lugar do nível (notificação de bloqueio,
 *              com tempo=), na mesma série do aviso
 *   ip         true = só para IPs; false = só para contas
 *   welcome    false = sem as boas-vindas junto do primeiro aviso
 */
( function ( atalaia ) {
'use strict';

/** Avisos por níveis no formato Predefinição|nível|página (o padrão de WP:AU) */
function serie( tpl ) {
	return {
		1: tpl + '|1|$pagina',
		2: tpl + '|2|$pagina',
		3: tpl + '|3|$pagina'
	};
}

atalaia.catalogo = {};

/* Boas-vindas junto do primeiro aviso, quando a discussão ainda não existe (WP:AU: "Nível 1 –
   Boa-fé. Deve incluir {{subst:bv}} caso seja o primeiro aviso ao usuário") */
atalaia.catalogo.boasVindas = {
	usuario: 'bv',
	ip: 'bv'
};

atalaia.catalogo.GRUPOS = [
	'Edições não construtivas',
	'Promoção',
	'Sem fontes ou difamação',
	'Práticas inaceitáveis',
	'Comportamento',
	'Artigos',
	'Discussões'
];

atalaia.catalogo.avisos = [
	/* ---------------- Por níveis ---------------- */
	{ id: 'vandalismo', grupo: 'Edições não construtivas', label: 'Vandalismo', levels: serie( 'Aviso-vandalismo' ),
		title: 'Edições não construtivas', summary: 'Aviso sobre vandalismo', match: [ 'aviso-vandalismo', 'vandalismo|' ],
		reverter: true, rollback: true, bloqueio: true },
	{ id: 'teste', grupo: 'Edições não construtivas', label: 'Testes de edição', levels: serie( 'Av-teste' ),
		title: 'Testes nos artigos', summary: 'Aviso sobre testes', match: [ 'av-teste' ],
		reverter: true, rollback: true, bloqueio: true },
	{ id: 'remocao', grupo: 'Edições não construtivas', label: 'Remoção de conteúdo', levels: serie( 'Av-Remoção' ),
		title: 'Branqueamento de página, remoção de conteúdo', summary: 'Aviso sobre remoção de conteúdos', match: [ 'av-remoção' ],
		reverter: true, rollback: true, bloqueio: true },
	{ id: 'tag', grupo: 'Edições não construtivas', label: 'Remoção de marcação', levels: serie( 'Aviso-tag' ),
		title: 'Remoção de predefinições de manutenção', summary: 'Aviso sobre remoção de predefinições de manutenção', match: [ 'aviso-tag' ],
		reverter: true, bloqueio: true },
	{ id: 'generico', grupo: 'Edições não construtivas', label: 'Genérico (impróprio)',
		levels: { 1: 'Aviso|$pagina', 2: 'Aviso2|$pagina', 3: 'Aviso3|$pagina' },
		title: 'Aviso genérico sobre edição imprópria', summary: 'Aviso', match: [ 'subst:aviso|', 'predefinição:aviso|' ],
		reverter: true },
	{ id: 'spam', grupo: 'Promoção', label: 'Spam (ligações)', levels: serie( 'Av-Spam' ),
		title: 'Adição de ligações spam', summary: 'Aviso sobre spam', match: [ 'av-spam' ],
		reverter: true, rollback: true, bloqueio: true },
	{ id: 'publicidade', grupo: 'Promoção', label: 'Publicidade', levels: serie( 'Av-pub' ),
		title: 'Uso da Wikipédia para publicidade ou promoção', summary: 'Aviso sobre divulgação publicitária', match: [ 'av-pub' ],
		reverter: true, bloqueio: true },
	{ id: 'fontes', grupo: 'Sem fontes ou difamação', label: 'Sem fontes',
		levels: { 1: 'Aviso-cite fonte|$pagina|1', 2: 'Aviso-cite fonte|$pagina|2', 3: 'Aviso-cite fonte|$pagina|3' },
		title: 'Adição de material não referenciado', summary: 'Aviso sobre falta de fontes', match: [ 'aviso-cite fonte' ],
		reverter: true },
	{ id: 'bpv', grupo: 'Sem fontes ou difamação', label: 'Pessoas vivas (BPV)', levels: serie( 'Av-Bpv' ), welcome: false,
		title: 'Adição controversa sobre pessoas vivas', summary: 'Aviso sobre difamação', match: [ 'av-bpv', 'adição de difamação' ],
		reverter: true, rollback: true, bloqueio: true },
	{ id: 'ia', grupo: 'Práticas inaceitáveis', label: 'Uso de IA', levels: serie( 'Aviso-IA' ),
		title: 'Uso de inteligência artificial', summary: 'Aviso sobre uso de IA', match: [ 'aviso-ia' ],
		reverter: true, bloqueio: true },
	{ id: 'mocao', grupo: 'Práticas inaceitáveis', label: 'Moção de páginas', levels: serie( 'Aviso-moção' ),
		title: 'Movimentações (moção) de páginas', summary: 'Aviso sobre moção indevida', match: [ 'aviso-moção' ],
		bloqueio: true },
	{ id: 'ataques', grupo: 'Comportamento', label: 'Ataques pessoais', levels: serie( 'Av-nfap' ),
		title: 'Ataques pessoais dirigidos a editores', summary: 'Aviso sobre ataques pessoais', match: [ 'av-nfap' ],
		reverter: true, rollback: true, bloqueio: true },

	/* ---------------- Nível único: discussões ---------------- */
	{ id: 'forum', grupo: 'Discussões', label: 'Discussão como fórum', code: 'Aviso-não é um fórum|1|$pagina', welcome: false,
		title: 'Página de discussão usada como fórum', summary: 'Aviso de uso de páginas de discussão como fórum', reverter: true },
	{ id: 'facebook', grupo: 'Discussões', label: 'Não é rede social', code: 'Aviso-facebook',
		title: 'A Wikipédia não é uma rede social', summary: 'Aviso sobre uso como rede social' },
	{ id: 'assine', grupo: 'Discussões', label: 'Não assinou', code: 'Aviso-assine',
		title: 'Não assinou comentários', summary: 'Aviso sobre assinatura de comentários' },
	{ id: 'comentarios', grupo: 'Discussões', label: 'Mudou comentários alheios', code: 'Aviso-comentários', welcome: false,
		title: 'Mudanças nos comentários de outros em páginas de discussão', summary: 'Aviso sobre mudança de comentários alheios', reverter: true },
	{ id: 'pdu', grupo: 'Discussões', label: 'Uso da PDU', code: 'Av-pdu',
		title: 'Uso impróprio de página de discussão de usuário', summary: 'Aviso sobre uso impróprio de página de discussão de usuário' },

	/* ---------------- Nível único: artigos ---------------- */
	{ id: 'fonte-removida', grupo: 'Artigos', label: 'Removeu fontes', code: 'Av-fonte|$pagina',
		title: 'Removendo fontes', summary: 'Aviso sobre remoção de fontes', reverter: true },
	{ id: 'fnc', grupo: 'Artigos', label: 'Fontes não confiáveis', code: 'Aviso-fontes não confiáveis|$pagina',
		title: 'Adicionando fontes não confiáveis', summary: 'Aviso sobre uso de fontes não confiáveis', reverter: true },
	{ id: 'imdb', grupo: 'Artigos', label: 'IMDb como fonte', code: 'Aviso-IMDb|$pagina',
		title: 'Citando o IMDb como fonte', summary: 'Aviso sobre uso do IMDb como fonte', reverter: true },
	{ id: 'wp-fonte', grupo: 'Artigos', label: 'Wikipédia como fonte', code: 'Aviso-Wikipédia|$pagina',
		title: 'Citando a Wikipédia como fonte', summary: 'Aviso sobre uso da Wikipédia como fonte', reverter: true },
	{ id: 'vlp', grupo: 'Artigos', label: 'Variante do português', code: 'Aviso-ortografia|$pagina',
		title: 'Mudando entre variantes do português sem necessidade', summary: 'Aviso sobre mudanças entre [[WP:VLP]]', reverter: true },
	{ id: 'layout', grupo: 'Artigos', label: 'Mudança drástica de layout', code: 'Av-layout|$pagina',
		title: 'Mudanças drásticas no layout de artigos', summary: 'Aviso sobre mudanças drásticas em layout de artigos', reverter: true },
	{ id: 'icones', grupo: 'Artigos', label: 'Ícones ou bandeiras', code: 'Aviso-ícones|$pagina',
		title: 'Uso indevido de ícones ou bandeiras', summary: 'Aviso sobre uso indevido de ícones ou bandeiras', reverter: true },
	{ id: 'blogue', grupo: 'Artigos', label: 'Não é um blogue', code: 'Aviso-blogue|$pagina',
		title: 'Uso como blogue ou plataforma de divulgação', summary: 'Aviso sobre não ser um blogue', reverter: true },
	{ id: 'vda', grupo: 'Artigos', label: 'Violação de direitos de autor', code: 'Aviso-cópia|$pagina',
		title: 'Conteúdo copiado (VDA)', summary: 'Aviso sobre violação de direitos de autor', reverter: true },
	{ id: 'vda-suspeito', grupo: 'Artigos', label: 'Suspeita de VDA', code: 'Aviso-suspeito|$pagina|15 minutos',
		title: 'Suspeita de violação de direitos de autor', summary: 'Aviso sobre suspeita de violação de direitos de autor' },
	{ id: 'assinatura', grupo: 'Artigos', label: 'Assinou artigo', code: 'Aviso-assinatura|$pagina',
		title: 'Assinando artigos', summary: 'Aviso sobre assinatura em artigos', reverter: true },
	{ id: 'autobiografia', grupo: 'Artigos', label: 'Autobiografia', code: 'Aviso-autobiografia|$pagina',
		title: 'Criando autobiografias', summary: 'Aviso sobre autobiografia' },
	{ id: 'categoria', grupo: 'Artigos', label: 'Categorias', code: 'av-categoria|$pagina',
		title: 'Adicionando categorias', summary: 'Aviso sobre artigo não categorizado', match: [ 'av-categoria' ] },
	{ id: 'ligacoes', grupo: 'Artigos', label: 'Ligações internas', code: 'Aviso-ligações internas|$pagina',
		title: 'Adicionando ligações internas', summary: 'Aviso sobre ligações internas' },
	{ id: 'traducao', grupo: 'Artigos', label: 'Tradução em andamento', code: 'Aviso-tradução|$pagina',
		title: 'Notas de tradução em progresso', summary: 'Aviso sobre tradução em andamento de artigos' },
	{ id: 'previsao', grupo: 'Artigos', label: 'Mostrar previsão', code: 'Mostrar previsão|$pagina',
		title: 'Use o botão de previsão para evitar erros', summary: 'Aviso sobre botão de previsão' },
	{ id: 'informe', grupo: 'Artigos', label: 'Marcou sem informar', code: 'informar|$pagina',
		title: 'Predefinição de aviso ou alerta em artigo sem informar', summary: 'Aviso sobre inclusão de predefinição de aviso ou alerta em artigo sem informar' },

	/* ---------------- Nível único: comportamento ---------------- */
	{ id: 'pagina-pessoal', grupo: 'Comportamento', label: 'Editou página de usuário alheia', code: 'Av-página pessoal',
		title: 'Edição em página de usuário alheia', summary: 'Aviso sobre edição em página de usuário alheia', reverter: true },
	{ id: 'r3r', grupo: 'Comportamento', label: 'Regra das três reversões', code: 'Aviso-R3R|$pagina', welcome: false,
		title: 'Potencialmente violando a regra das três reversões', summary: 'Aviso sobre a regra das três reversões' },
	{ id: 'conflito', grupo: 'Comportamento', label: 'Conflito de interesses', code: 'Aviso-conflito de interesses|$pagina',
		title: 'Indícios de conflito de interesses', summary: 'Aviso sobre conflitos de interesses' },
	{ id: 'ameaca', grupo: 'Comportamento', label: 'Ameaça legal', code: 'Av-ameaça', welcome: false,
		title: 'Fazer ameaças legais', summary: 'Aviso sobre ameaças judiciais' },
	{ id: 'nome', grupo: 'Comportamento', label: 'Nome de usuário impróprio', code: 'Nome impróprio', ip: false, welcome: false,
		title: 'Nome de usuário impróprio, passível de bloqueio', summary: 'Aviso sobre nome de usuário impróprio' }
];

/*
 * Regras de eliminação rápida (WP:ER), as mesmas do Ronda (ronda.catalog.speedy).
 *   rule, title, ns (domínios; sem ela, todos), talk (só discussões),
 *   redirect (só redirecionamentos), noWarn (sem aviso ao criador)
 */
atalaia.catalogo.er = [
	{ rule: 'A2', title: 'Sem contexto', ns: [ 0 ] },
	{ rule: 'A3', title: 'Sem conteúdo', ns: [ 0 ] },
	{ rule: 'A4', title: 'Sem indicação de importância (pessoas, animais, organizações, conteúdo web, eventos)', ns: [ 0 ] },
	{ rule: 'A5', title: 'Sem indicação de importância (gravações musicais e livros)', ns: [ 0 ] },
	{ rule: 'A6', title: 'Artigo criado recentemente que duplica um tópico existente', ns: [ 0 ] },
	{ rule: 'C1', title: 'Categoria vazia, desnecessária ou substituída', ns: [ 14 ], noWarn: true },
	{ rule: 'D1', title: 'Discussão de página inexistente', talk: true, noWarn: true },
	{ rule: 'D2', title: 'Discussão de página para eliminação ou com histórico irrelevante', talk: true, noWarn: true },
	{ rule: 'U1', title: 'Uso impróprio da página de usuário', ns: [ 2, 3 ] },
	{ rule: 'U2', title: 'Página de usuário criada por outro usuário', ns: [ 2 ] },
	{ rule: 'P1', title: 'Predefinição vazia, desnecessária ou substituída', ns: [ 10 ], noWarn: true },
	{ rule: 'P2', title: 'Predefinição que é uma deturpação das regras', ns: [ 10 ] },
	{ rule: 'F1', title: 'Ficheiro duplicado ou que não cumpre a política de conteúdo restrito', ns: [ 6 ] },
	{ rule: 'R1', title: 'Redirecionamento indevido, desnecessário, sem afluentes, para página inexistente ou eliminada', redirect: true, noWarn: true },
	{ rule: 'R2', title: 'Redirecionamento sem histórico relevante (mover para cá a página redirecionada)', redirect: true, noWarn: true },
	{ rule: 'G1', title: 'Eliminação técnica', noWarn: true },
	{ rule: 'G2', title: 'Impróprio' },
	{ rule: 'G3', title: 'Violação flagrante de direitos de autor, sem histórico relevante', ns: [ 0 ] },
	{ rule: 'G4', title: 'Página criada por editor bloqueado ou banido', ns: [ 0 ] },
	{ rule: 'G5', title: 'Aparecimento recorrente (conteúdo igual ao eliminado por consenso)' },
	{ rule: 'G6', title: 'Título é spam', ns: [ 0 ] },
	{ rule: 'G7', title: 'Eliminação a pedido do autor' }
];

/* Domínios em que não se propõe eliminação rápida pelo Atalaia (MediaWiki, Módulo) */
atalaia.catalogo.erProibidos = [ 8, 828 ];

/*
 * Barra de ações: ids na ordem padrão. As ações do Ronda (ronda-<id>) entram
 * depois destas, desligadas, quando o Ronda está instalado; o usuário escolhe
 * quais mostrar em "Personalizar a barra".
 */
atalaia.catalogo.barra = [
	'reverter-vandalismo',
	'reverter-avisar',
	'reverter',
	'reverter-bf',
	'avisar',
	'notificar',
	'bloquear',
	'aprovar',
	'eliminar-rapida',
	'patrulhar',
	'agradecer',
	'ignorar',
	'anterior',
	'proxima',
	'pagina',
	'historico',
	'contribuicoes'
];

/*
 * Atalhos de teclado padrão (e.key, minúsculo). Valem só na tela do Atalaia,
 * fora de campos de texto e de janelas abertas. Q e R vêm do Huggle.
 */
atalaia.catalogo.atalhos = {
	'reverter-vandalismo': 'q',
	'reverter-avisar': 'e',
	reverter: 'r',
	'reverter-bf': 'g',
	avisar: 'w',
	notificar: 'v',
	bloquear: 'k',
	aprovar: 'a',
	'eliminar-rapida': 'd',
	patrulhar: 'p',
	agradecer: 't',
	ignorar: 'i',
	anterior: 'arrowleft',
	proxima: 'arrowright',
	pagina: 'o',
	historico: 'h',
	contribuicoes: 'c',
	pausar: 'z'
};

/* Blocos das colunas laterais, na ordem padrão: coluna e se começam abertos */
atalaia.catalogo.blocos = [
	{ id: 'fila', coluna: 'esquerda', aberto: true },
	{ id: 'usuario', coluna: 'direita', aberto: true },
	{ id: 'pontuacao', coluna: 'direita', aberto: true },
	{ id: 'pagina', coluna: 'direita', aberto: true },
	{ id: 'contribuicoes', coluna: 'direita', aberto: false },
	{ id: 'sessao', coluna: 'direita', aberto: true }
];

/* Grupos de usuários sugeridos no editor de filas (a lista aceita qualquer nome) */
atalaia.catalogo.gruposSugeridos = [ 'autoconfirmed', 'extendedconfirmed', 'autoreviewer', 'rollbacker',
	'eliminator', 'sysop', 'bot', 'temp', '*' ];

}( window.atalaia ) );
