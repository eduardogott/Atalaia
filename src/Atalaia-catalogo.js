/**
 * Atalaia — catálogos
 *
 * - atalaia.catalogo.avisos: os avisos mais usados na patrulha, com os MESMOS ids,
 *   predefinições, resumos e marcas ocultas do catálogo do Ronda
 *   (ronda.catalog.warnings). Assim, um aviso deixado por uma ferramenta é
 *   reconhecido pela outra na hora de sugerir o nível seguinte, mesmo que só uma
 *   delas esteja instalada. A lista completa fica no Ronda.
 * - atalaia.catalogo.barra: ações da barra, na ordem padrão.
 * - atalaia.catalogo.atalhos: teclas padrão (o usuário muda em "Personalizar a barra").
 *
 * Campos de cada aviso (os mesmos do Ronda):
 *   id, label, title, code, levels { 1, 2, 3 }, summary, match, ip, welcome
 */
( function ( atalaia ) {
'use strict';

/** Avisos em série no formato Predefinição|nível|página */
function serie( tpl ) {
	return {
		1: tpl + '|1|$pagina',
		2: tpl + '|2|$pagina',
		3: tpl + '|3|$pagina'
	};
}

atalaia.catalogo = {};

atalaia.catalogo.boasVindas = {
	usuario: 'bem-vindo(a)',
	ip: 'bem-vindo IP'
};

atalaia.catalogo.avisos = [
	/* ---------------- Em série (níveis 1 a 3) ---------------- */
	{ id: 'vandalismo', label: 'Vandalismo', levels: serie( 'Vandalismo' ),
		title: 'Não vandalize os artigos', summary: 'Aviso sobre vandalismo', match: [ 'aviso-vandalismo' ] },
	{ id: 'teste', label: 'Testes', levels: serie( 'Av-teste' ),
		title: 'Não faça testes nos artigos', summary: 'Aviso sobre testes', match: [ 'av-teste' ] },
	{ id: 'remocao', label: 'Remoção de conteúdo', levels: serie( 'Av-Remoção' ),
		title: 'Não remova conteúdo dos artigos', summary: 'Aviso sobre remoção de conteúdos', match: [ 'av-remoção' ] },
	{ id: 'generico', label: 'Genérico (erro em artigo)',
		levels: { 1: 'aviso|$pagina', 2: 'aviso2|$pagina', 3: 'aviso3|$pagina' },
		title: 'Aviso genérico sobre erro em artigo', summary: 'Aviso', match: [ 'subst:aviso|', 'predefinição:aviso|' ] },
	{ id: 'spam', label: 'Spam', levels: serie( 'Av-Spam' ),
		title: 'Não insira ligações externas inadequadas', summary: 'Aviso sobre spam', match: [ 'av-spam' ] },
	{ id: 'publicidade', label: 'Publicidade', levels: serie( 'Av-pub' ),
		title: 'Não inclua informações promocionais', summary: 'Aviso sobre divulgação publicitária', match: [ 'av-pub' ] },
	{ id: 'bpv', label: 'Difamação (BPV)', levels: serie( 'Av-Bpv' ), welcome: false,
		title: 'Não adicione conteúdo difamatório em biografias de pessoas vivas', summary: 'Aviso sobre difamação',
		match: [ 'av-bpv', 'adição de difamação' ] },
	{ id: 'fontes', label: 'Cite fontes',
		levels: { 1: 'Aviso-cite fonte|$pagina', 2: 'Aviso-cite fonte|$pagina|2', 3: 'Aviso-cite fonte|$pagina|3' },
		title: 'Faltou citar fontes', summary: 'Aviso sobre falta de fontes', match: [ 'aviso-cite fonte' ] },
	{ id: 'ia', label: 'Uso de IA', levels: serie( 'Aviso-IA' ),
		title: 'Não use IA para editar artigos', summary: 'Aviso sobre uso de IA', match: [ 'aviso-ia' ] },
	{ id: 'tag', label: 'Remoção de marcação', levels: serie( 'Aviso-tag' ),
		title: 'Não remova predefinições de manutenção', summary: 'Aviso sobre remoção de predefinições de manutenção' },
	{ id: 'ataques', label: 'Ataques pessoais', levels: serie( 'Av-nfap' ),
		title: 'Não faça ataques pessoais', summary: 'Aviso sobre ataques pessoais', match: [ 'av-nfap' ] },

	/* ---------------- Avulsos ---------------- */
	{ id: 'linguagem', label: 'Linguagem inadequada', code: 'linguagem incorreta',
		title: 'Não insulte nem use linguagem inadequada', summary: 'Aviso sobre linguagem inadequada' },
	{ id: 'fonte-removida', label: 'Fontes removidas', code: 'Av-fonte|$pagina',
		title: 'Não remova fontes', summary: 'Aviso sobre remoção de fontes' },
	{ id: 'vlp', label: 'Variante da língua (VLP)', code: 'Aviso-ortografia|$pagina',
		title: 'Não mude a variante da língua portuguesa', summary: 'Aviso sobre mudanças entre [[WP:VLP]]' },
	{ id: 'npi', label: 'Pesquisa inédita', code: 'Av-npi|$pagina',
		title: 'Material não verificável por fontes', summary: 'Aviso sobre pesquisa inédita' },
	{ id: 'parcial', label: 'Parcialidade', code: 'Aviso-pdi|$pagina',
		title: 'Não faça edições parciais', summary: 'Aviso sobre parcialidade' }
];

/*
 * Barra de ações: ids na ordem padrão. As ações do Ronda (ronda-<id>) entram
 * depois destas, desligadas, quando o Ronda está instalado; o usuário escolhe
 * quais mostrar em "Personalizar a barra".
 */
atalaia.catalogo.barra = [
	'reverter-vandalismo',
	'reverter',
	'reverter-bf',
	'avisar',
	'notificar',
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
	reverter: 'r',
	'reverter-bf': 'g',
	avisar: 'w',
	notificar: 'v',
	patrulhar: 'p',
	agradecer: 't',
	ignorar: 'i',
	anterior: 'arrowleft',
	proxima: 'arrowright',
	pagina: 'o',
	historico: 'h',
	contribuicoes: 'c',
	pausar: ' '
};

/* Domínios oferecidos nos filtros rápidos (o campo aceita qualquer lista) */
atalaia.catalogo.dominios = [
	[ '0', 'Principal' ],
	[ '0|2|4|10|14|100|102', 'Conteúdo e projeto' ],
	[ '', 'Todos' ]
];

}( window.atalaia ) );
