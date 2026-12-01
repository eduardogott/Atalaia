/**
 * Atalaia — pacote para o console (gerado por gerar-pacote-console.js).
 * Abra Especial:Página_em_branco/Atalaia, cole este arquivo inteiro no console e pressione Enter.
 * Simulação ligada: nada é gravado. Para gravar de verdade, troque para dryRun: false.
 */
window.atalaiaConfig = { dryRun: true };

mw.loader.using( ["jquery.ui","mediawiki.api","mediawiki.util","mediawiki.user","mediawiki.storage","mediawiki.notification","mediawiki.diff.styles"] ).then( function () {
// Permite colar de novo sem duplicar a tela
if ( window.atalaia && window.atalaia.desmontar ) {
	window.atalaia.desmontar();
}
delete window.atalaia;
$( '#atalaia-console-css' ).remove();
$( '<style id="atalaia-console-css"></style>' ).text( "/**\n * Atalaia — estilo\n *\n * Cores das variáveis do MediaWiki (Codex), com valores de reserva: valem também\n * no modo escuro. Os diálogos usam o tema do jQuery UI do skin, como no Ronda.\n */\n\n/* ------------------------------------------------------------------ *\n * Tela cheia (Especial:Página em branco/Atalaia): usa toda a largura\n * ------------------------------------------------------------------ */\nhtml.atalaia-tela-cheia .mw-page-container,\nhtml.atalaia-tela-cheia .mw-content-container,\nhtml.atalaia-tela-cheia .vector-body {\n\tmax-width: none !important;\n}\n\nhtml.atalaia-tela-cheia #siteSub,\nhtml.atalaia-tela-cheia #contentSub {\n\tdisplay: none;\n}\n\n/* ------------------------------------------------------------------ *\n * Estrutura\n * ------------------------------------------------------------------ */\n.atalaia {\n\t--atalaia-borda: var( --border-color-subtle, #c8ccd1 );\n\t--atalaia-fundo: var( --background-color-base, #fff );\n\t--atalaia-fundo-suave: var( --background-color-neutral-subtle, #f8f9fa );\n\t--atalaia-texto-suave: var( --color-subtle, #54595d );\n\t--atalaia-progressivo: var( --color-progressive, #36c );\n\t--atalaia-perigo: var( --color-destructive, #d73333 );\n\t--atalaia-aviso: var( --color-warning, #ab7f2a );\n\t--atalaia-sucesso: var( --color-success, #177860 );\n\tfont-size: 0.875rem;\n\tline-height: 1.4;\n\tcolor: var( --color-base, #202122 );\n\tbackground: var( --atalaia-fundo );\n\tborder: 1px solid var( --atalaia-borda );\n\tborder-radius: 3px;\n\toverflow: hidden;\n}\n\n.atalaia-icone {\n\tdisplay: inline-flex;\n\tvertical-align: middle;\n}\n\n.atalaia-icone svg {\n\twidth: 20px;\n\theight: 20px;\n\tfill: currentColor;\n}\n\n/* ---------------- Topo ---------------- */\n.atalaia-topo {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\talign-items: center;\n\tgap: 0.5em;\n\tpadding: 0.35em 0.6em;\n\tbackground: var( --atalaia-fundo-suave );\n\tborder-bottom: 1px solid var( --atalaia-borda );\n}\n\n.atalaia-marca {\n\tdisplay: inline-flex;\n\talign-items: center;\n\tgap: 0.3em;\n\tfont-weight: bold;\n\tletter-spacing: 0.03em;\n}\n\n.atalaia-selo {\n\tpadding: 0 0.5em;\n\tborder-radius: 2px;\n\tcolor: var( --color-inverted-fixed, #fff );\n\tbackground: var( --atalaia-aviso );\n\tfont-size: 0.85em;\n}\n\n.atalaia-estado {\n\tcolor: var( --atalaia-texto-suave );\n}\n\n.atalaia-estado::before {\n\tcontent: '●';\n\tmargin-right: 0.3em;\n\tcolor: var( --atalaia-sucesso );\n}\n\n.atalaia-estado-pausado::before {\n\tcolor: var( --atalaia-texto-suave );\n}\n\n.atalaia-estado-erro,\n.atalaia-estado-erro::before {\n\tcolor: var( --atalaia-perigo );\n}\n\n.atalaia-topo-acoes {\n\tdisplay: inline-flex;\n\talign-items: center;\n\tgap: 0.25em;\n\tmargin-left: auto;\n}\n\n.atalaia-botao-topo {\n\tdisplay: inline-flex;\n\tpadding: 0.25em;\n\tborder-radius: 2px;\n\tcolor: var( --color-base, #202122 );\n\tcursor: pointer;\n}\n\n.atalaia-botao-topo:hover,\n.atalaia-botao-topo:focus {\n\tbackground: var( --background-color-interactive, #eaecf0 );\n}\n\n.atalaia-login {\n\tpadding: 0.4em 0.8em;\n\tbackground: var( --background-color-warning-subtle, #fdf2d5 );\n\tborder-bottom: 1px solid var( --atalaia-borda );\n}\n\n/* ---------------- Corpo: fila | painel ---------------- */\n.atalaia-corpo {\n\tdisplay: grid;\n\tgrid-template-columns: minmax( 220px, 300px ) 1fr;\n\theight: calc( 100vh - 240px );\n\tmin-height: 420px;\n}\n\n.atalaia-modo-faixa .atalaia-corpo {\n\theight: 460px;\n\tmin-height: 0;\n}\n\n.atalaia-lista {\n\tmargin: 0;\n\tpadding: 0;\n\tlist-style: none;\n\toverflow-y: auto;\n\tborder-right: 1px solid var( --atalaia-borda );\n}\n\n.atalaia-entrada {\n\tdisplay: flex;\n\talign-items: flex-start;\n\tgap: 0.5em;\n\tmargin: 0;\n\tpadding: 0.4em 0.6em;\n\tborder-bottom: 1px solid var( --atalaia-borda );\n\tcursor: pointer;\n}\n\n.atalaia-entrada:hover,\n.atalaia-entrada:focus {\n\tbackground: var( --background-color-interactive-subtle, #f8f9fa );\n\toutline: none;\n}\n\n.atalaia-entrada-texto {\n\tdisplay: flex;\n\tflex-direction: column;\n\tmin-width: 0;\n}\n\n.atalaia-entrada-titulo {\n\tfont-weight: bold;\n\toverflow: hidden;\n\ttext-overflow: ellipsis;\n\twhite-space: nowrap;\n}\n\n.atalaia-entrada-titulo .atalaia-icone svg,\n.atalaia-entrada-sub .atalaia-icone svg {\n\twidth: 14px;\n\theight: 14px;\n\tmargin-right: 0.2em;\n}\n\n.atalaia-entrada-sub {\n\tcolor: var( --atalaia-texto-suave );\n\tfont-size: 0.9em;\n\toverflow: hidden;\n\ttext-overflow: ellipsis;\n\twhite-space: nowrap;\n}\n\n.atalaia-lista-vazia {\n\tpadding: 1em;\n\tcolor: var( --atalaia-texto-suave );\n}\n\n.atalaia-pontos {\n\tflex: 0 0 auto;\n\tmin-width: 2.2em;\n\tpadding: 0 0.3em;\n\tborder-radius: 2px;\n\ttext-align: center;\n\tfont-weight: bold;\n\tcolor: var( --color-inverted-fixed, #fff );\n\tbackground: var( --color-subtle, #72777d );\n}\n\n.atalaia-pontos-alto {\n\tbackground: var( --atalaia-perigo );\n}\n\n.atalaia-pontos-medio {\n\tbackground: var( --atalaia-aviso );\n}\n\n.atalaia-mais {\n\tcolor: var( --atalaia-sucesso );\n}\n\n.atalaia-menos {\n\tcolor: var( --atalaia-perigo );\n}\n\n/* ---------------- Painel ---------------- */\n.atalaia-painel {\n\tdisplay: flex;\n\tflex-direction: column;\n\tmin-width: 0;\n\toverflow-y: auto;\n}\n\n.atalaia-vazio {\n\tpadding: 2em 1em;\n\tcolor: var( --atalaia-texto-suave );\n\ttext-align: center;\n}\n\n.atalaia-cabecalho {\n\tpadding: 0.5em 0.8em;\n\tborder-bottom: 1px solid var( --atalaia-borda );\n}\n\n.atalaia-cabecalho > div {\n\tmargin: 0.15em 0;\n}\n\n.atalaia-cab-titulo {\n\tfont-size: 1.15em;\n\tfont-weight: bold;\n}\n\n.atalaia-cab-nome {\n\tfont-weight: bold;\n\tmargin-left: 0.2em;\n}\n\n.atalaia-cab-links,\n.atalaia-cab-dados {\n\tcolor: var( --atalaia-texto-suave );\n}\n\n.atalaia-cab-resumo {\n\tfont-style: italic;\n}\n\n.atalaia-etiqueta {\n\tdisplay: inline-block;\n\tmargin-left: 0.4em;\n\tpadding: 0 0.4em;\n\tborder: 1px solid var( --atalaia-borda );\n\tborder-radius: 2px;\n\tfont-size: 0.85em;\n\tcolor: var( --atalaia-texto-suave );\n\tbackground: var( --atalaia-fundo-suave );\n}\n\n.atalaia-etiqueta-tag {\n\tmargin-left: 0;\n}\n\n.atalaia-etiqueta-nova {\n\tborder-color: var( --atalaia-progressivo );\n\tcolor: var( --atalaia-progressivo );\n}\n\n.atalaia-etiqueta-aviso {\n\tborder-color: var( --atalaia-aviso );\n\tcolor: var( --atalaia-aviso );\n}\n\n.atalaia-etiqueta-aviso.atalaia-nivel-3 {\n\tborder-color: var( --atalaia-perigo );\n\tcolor: var( --atalaia-perigo );\n\tfont-weight: bold;\n}\n\n/* ---------------- Barra de ações ---------------- */\n.atalaia-barra {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\tgap: 0.3em;\n\tpadding: 0.4em 0.8em;\n\tborder-bottom: 1px solid var( --atalaia-borda );\n\tbackground: var( --atalaia-fundo-suave );\n}\n\n.atalaia-barra:empty {\n\tdisplay: none;\n}\n\n.atalaia-botao {\n\tdisplay: inline-flex;\n\talign-items: center;\n\tgap: 0.3em;\n\tmin-width: 34px;\n\theight: 34px;\n\tpadding: 0 0.45em;\n\tborder: 1px solid var( --atalaia-borda );\n\tborder-radius: 2px;\n\tcolor: var( --color-base, #202122 );\n\tbackground: var( --background-color-interactive-subtle, #f8f9fa );\n\tfont: inherit;\n\tcursor: pointer;\n}\n\n.atalaia-botao:hover:not( :disabled ),\n.atalaia-botao:focus-visible {\n\tbackground: var( --background-color-interactive, #eaecf0 );\n\tborder-color: var( --border-color-interactive, #72777d );\n}\n\n.atalaia-botao:disabled {\n\topacity: 0.35;\n\tcursor: default;\n}\n\n.atalaia-tipo-perigo {\n\tcolor: var( --atalaia-perigo );\n}\n\n.atalaia-tipo-aviso {\n\tcolor: var( --atalaia-aviso );\n}\n\n.atalaia-tipo-navegar {\n\tcolor: var( --atalaia-progressivo );\n}\n\n/* Ações vindas do Ronda: um traço embaixo, como o botão marcado da barra dele */\n.atalaia-de-ronda {\n\tbox-shadow: inset 0 -2px 0 var( --atalaia-progressivo );\n}\n\n.atalaia-barra-nav {\n\tborder-bottom: 0;\n}\n\n/* ---------------- Barra do Ronda dentro do Atalaia ---------------- */\n.atalaia-ronda #ronda-toolbar {\n\tmargin: 0;\n\tborder-left: 0;\n\tborder-right: 0;\n\tborder-radius: 0;\n}\n\n.atalaia-ronda:empty {\n\tdisplay: none;\n}\n\n/* Modo de ícones: só os painéis do Ronda (Informações, Filas…) aparecem; a barra\n   em si não ocupa espaço (o estilo dela usa seletores fortes, por isso o !important) */\n.atalaia-ronda-oculta #ronda-toolbar {\n\tdisplay: contents !important;\n}\n\n.atalaia-ronda-oculta #ronda-toolbar > :not( .ronda-userpanel ) {\n\tdisplay: none !important;\n}\n\n/* ---------------- Estado e diff ---------------- */\n.atalaia-status {\n\tpadding: 0 0.8em;\n}\n\n.atalaia-status:empty {\n\tdisplay: none;\n}\n\n.atalaia-status-ok {\n\tpadding: 0.3em 0.8em;\n\tcolor: var( --atalaia-sucesso );\n\tbackground: var( --background-color-success-subtle, #dff2eb );\n}\n\n.atalaia-status-aviso {\n\tpadding: 0.3em 0.8em;\n\tcolor: var( --color-base, #202122 );\n\tbackground: var( --background-color-warning-subtle, #fdf2d5 );\n}\n\n.atalaia-status-erro {\n\tpadding: 0.3em 0.8em;\n\tcolor: var( --atalaia-perigo );\n\tbackground: var( --background-color-error-subtle, #ffe9e5 );\n}\n\n.atalaia-diff {\n\tpadding: 0.4em 0.6em;\n}\n\n.atalaia-diff col.diff-marker {\n\twidth: 1.5em;\n}\n\n.atalaia-diff col.diff-content {\n\twidth: calc( 50% - 1.5em );\n}\n\n.atalaia-diff table.diff {\n\twidth: 100%;\n\tmargin: 0;\n\ttable-layout: fixed;\n}\n\n.atalaia-novo {\n\tmax-height: none;\n\twhite-space: pre-wrap;\n\tword-wrap: break-word;\n}\n\n.atalaia-dica,\n.atalaia-carregando {\n\tcolor: var( --atalaia-texto-suave );\n}\n\n.atalaia-erro {\n\tcolor: var( --atalaia-perigo );\n}\n\n/* ------------------------------------------------------------------ *\n * Diálogos\n * ------------------------------------------------------------------ */\n.atalaia-form .atalaia-linha {\n\tdisplay: flex;\n\tflex-direction: column;\n\tgap: 0.2em;\n\tmargin: 0 0 0.6em;\n}\n\n.atalaia-form .atalaia-check {\n\tdisplay: block;\n\tmargin: 0 0 0.4em;\n}\n\n.atalaia-form .atalaia-campo {\n\tbox-sizing: border-box;\n\twidth: 100%;\n}\n\n.atalaia-form .atalaia-numero {\n\twidth: 8em;\n}\n\n.atalaia-form .atalaia-secao {\n\tmargin: 1em 0 0.4em;\n\tpadding-bottom: 0.2em;\n\tfont-size: 1em;\n\tborder-bottom: 1px solid var( --border-color-subtle, #c8ccd1 );\n}\n\n.atalaia-personalizar {\n\twidth: 100%;\n\tborder-collapse: collapse;\n}\n\n.atalaia-personalizar td,\n.atalaia-personalizar th {\n\tpadding: 0.2em 0.4em;\n\tborder-bottom: 1px solid var( --border-color-subtle, #c8ccd1 );\n\ttext-align: left;\n}\n\n.atalaia-personalizar .atalaia-tecla {\n\twidth: 6em;\n\ttext-align: center;\n}\n\n.atalaia-personalizar .atalaia-mover span {\n\tcursor: pointer;\n}\n\n/* Faixa aberta pelo botão Atalaia na barra do Ronda */\n.atalaia-faixa-ronda {\n\tpadding: 0;\n}\n\n.atalaia-faixa-ronda > .atalaia {\n\tborder: 0;\n\tborder-radius: 0;\n}\n\n/* ------------------------------------------------------------------ *\n * Telas estreitas (celular)\n * ------------------------------------------------------------------ */\n@media ( max-width: 720px ) {\n\t.atalaia-corpo,\n\t.atalaia-modo-faixa .atalaia-corpo {\n\t\tgrid-template-columns: 1fr;\n\t\tgrid-template-rows: auto 1fr;\n\t\theight: auto;\n\t}\n\n\t.atalaia-lista {\n\t\tmax-height: 30vh;\n\t\tborder-right: 0;\n\t\tborder-bottom: 1px solid var( --atalaia-borda );\n\t}\n\n\t.atalaia-botao {\n\t\tmin-width: 40px;\n\t\theight: 40px;\n\t}\n}\n" ).appendTo( 'head' );

/* ===== Atalaia-mensagens.js ===== */
/**
 * Atalaia — mensagens de interface
 *
 * Todos os textos que a interface mostra, por chave, agrupados pelo arquivo que os
 * usa (prefixos core-, fila-, acao-/acoes-, interface-, pref-, ronda-). O código chama
 * atalaia.msg( 'chave', parâmetros… ); $1, $2… são os parâmetros e
 * {{PLURAL:$1|singular|plural}} escolhe a forma pelo número.
 *
 * Não ficam aqui o conteúdo gravado na wiki (resumos de edição, predefinições) nem
 * os catálogos (Atalaia-catalogo.js).
 *
 * Para mudar um texto só para você:
 *   window.atalaiaConfig = { messages: { 'acao-reverter': 'Desfazer' } };
 */
window.atalaiaMessages = {
	/* ---------------- Núcleo ---------------- */
	'core-nome': 'Atalaia',
	'core-nome-versao': 'Atalaia $1',
	'core-ok': 'OK',
	'core-cancelar': 'Cancelar',
	'core-fechar': 'Fechar',
	'core-salvar': 'Salvar',
	'core-carregando': 'Carregando…',
	'core-erro-desconhecido': 'erro desconhecido',
	'core-simulacao': 'Simulação',
	'core-simulacao-dica': 'Nada é gravado na wiki: as escritas aparecem só no console',
	'core-simulacao-nada-salvo': 'Simulação: nada foi salvo ($1$2).',

	/* ---------------- Fila ---------------- */
	'fila-motivo-dano': 'dano provável ($1%)',
	'fila-motivo-ma-fe': 'má-fé provável ($1%)',
	'fila-motivo-ip': 'IP',
	'fila-motivo-temporario': 'conta temporária',
	'fila-motivo-novato': 'conta nova ($1 {{PLURAL:$1|edição|edições}})',
	'fila-motivo-avisado': 'já avisado (nível $1)',
	'fila-motivo-remocao': 'removeu $1 bytes',
	'fila-motivo-etiqueta': 'etiqueta $1',

	/* ---------------- Ações (barra) ---------------- */
	'acao-reverter-vandalismo': 'Reverter vandalismo e avisar',
	'acao-reverter-vandalismo-dica': 'Reverte (com a reversão rápida, se você tiver o direito) e avisa o usuário no nível seguinte',
	'acao-reverter': 'Reverter',
	'acao-reverter-dica': 'Desfaz as edições do usuário até a última versão de outra pessoa, sem avisar',
	'acao-reverter-bf': 'Reverter (boa-fé)',
	'acao-reverter-bf-dica': 'Reverte com um resumo de boa-fé e o motivo que você escrever',
	'acao-avisar': 'Avisar',
	'acao-avisar-dica': 'Deixa um aviso na discussão do usuário, com o nível sugerido',
	'acao-notificar': 'Notificar vandalismo',
	'acao-notificar-dica': 'Pede o bloqueio em WP:Pedidos/Notificações de vandalismo',
	'acao-patrulhar': 'Marcar como patrulhada',
	'acao-patrulhar-dica': 'Marca a edição como patrulhada, sem mexer nela',
	'acao-agradecer': 'Agradecer',
	'acao-agradecer-dica': 'Envia um agradecimento pela edição',
	'acao-ignorar': 'Ignorar usuário',
	'acao-ignorar-dica': 'Tira as edições deste usuário da fila (lista branca, salva nas preferências)',
	'acao-anterior': 'Anterior',
	'acao-proxima': 'Próxima',
	'acao-pagina': 'Abrir a página',
	'acao-historico': 'Histórico da página',
	'acao-contribuicoes': 'Contribuições do usuário',
	'acao-pausar': 'Pausar a fila',
	'acao-continuar': 'Continuar a fila',

	/* ---------------- Ações (resultado e diálogos) ---------------- */
	'acoes-sem-revisoes': 'a página não tem revisões',
	'acoes-outra-pessoa-editou': 'a última edição é de $1, não de $2',
	'acoes-nome-oculto': '(nome oculto)',
	'acoes-muitas-edicoes': 'há mais de 50 edições seguidas de $1; reverta pelo histórico',
	'acoes-todas-do-usuario': 'todas as edições da página são de $1',
	'acoes-revertendo': 'Revertendo…',
	'acoes-revertido': 'Revertida(s) $1 {{PLURAL:$1|edição|edições}}.',
	'acoes-revertido-e-avisado': 'Revertido e avisado (nível $1).',
	'acoes-nao-revertido': 'Não revertido: $1',
	'acoes-falhou': 'Falhou: $1',
	'acoes-bf-titulo': 'Reverter edição de boa-fé',
	'acoes-motivo': 'Motivo (vai no resumo)',
	'acoes-avisar-titulo': 'Avisar $1',
	'acoes-aviso': 'Aviso',
	'acoes-nivel-rotulo': 'Nível',
	'acoes-nivel': 'Nível $1',
	'acoes-pagina': 'Página',
	'acoes-avisar': 'Avisar',
	'acoes-avisando': 'Avisando $1…',
	'acoes-avisado': '$1 avisado: $2.',
	'acoes-ultimo-nivel': 'Último aviso de "$1": nível $2, em $3.',
	'acoes-sem-aviso-anterior': 'Nenhum aviso desta série nos últimos $1 dias.',
	'acoes-sugere-notificar': 'Depois do terceiro aviso, o próximo passo é notificar o vandalismo.',
	'acoes-ja-tem-nivel-3': 'O usuário já recebeu o terceiro aviso: notifique o vandalismo.',
	'acoes-aviso-pulado': 'Revertido. O aviso não foi enviado porque o mesmo aviso foi deixado há pouco ou a discussão acabou de ser editada.',
	'acoes-aviso-repetido': 'O aviso "$1" já foi deixado nas últimas 24 horas.',
	'acoes-discussao-recente': 'A discussão do usuário foi editada há menos de um minuto (por $1).',
	'acoes-confirmar': 'Confirmar',
	'acoes-avisar-mesmo-assim': 'Avisar mesmo assim',
	'acoes-notificar-titulo': 'Notificar vandalismo de $1',
	'acoes-notificar-rotulo': 'Texto do pedido',
	'acoes-notificar-texto': 'Continua vandalizando depois do último aviso (em [[$1]]).',
	'acoes-notificando': 'Enviando o pedido…',
	'acoes-notificado': 'Pedido de bloqueio de $1 enviado.',
	'acoes-patrulhada': 'Marcada como patrulhada.',
	'acoes-agradecido': 'Agradecimento enviado a $1.',

	/* ---------------- Tela ---------------- */
	'interface-titulo': 'Atalaia — mudanças recentes',
	'interface-fila': 'Fila de edições',
	'interface-barra': 'Ações',
	'interface-ordem': 'Ordem da fila',
	'interface-ordem-pontuacao': 'Mais suspeitas primeiro',
	'interface-ordem-tempo': 'Mais recentes primeiro',
	'interface-ao-vivo': 'Ao vivo · $1 na fila',
	'interface-pausado': 'Pausado · $1 na fila',
	'interface-erro-consulta': 'Falha ao consultar as mudanças recentes ($1); tentando de novo…',
	'interface-aguardando': 'Aguardando edições… Elas aparecem aqui assim que chegarem.',
	'interface-fila-vazia': 'Nenhuma edição na fila.',
	'interface-personalizar': 'Personalizar a barra',
	'interface-preferencias': 'Preferências do Atalaia',
	'interface-abrir-tela-cheia': 'Abrir o Atalaia em tela cheia',
	'interface-sem-anterior': 'Não há edição anterior no histórico.',
	'interface-ignorado': '$1 foi para a lista branca ($2 {{PLURAL:$2|edição saiu|edições saíram}} da fila).',
	'interface-desatualizado': '$1 editou a página depois desta edição.',
	'interface-alerta-titulo': 'Atalaia: edição suspeita ($1)',
	'interface-alerta-texto': '$1 — por $2',
	'interface-erro-diff': 'Não foi possível carregar o diff: $1',
	'interface-pagina-nova': 'Página nova: o texto da primeira versão.',
	'interface-diff-vazio': 'Sem diferenças visíveis (talvez só mudanças em espaços ou em dados).',
	'interface-diff': 'diff',
	'interface-historico': 'histórico',
	'interface-nova': 'nova',
	'interface-discussao': 'discussão',
	'interface-ip': 'IP',
	'interface-temporario': 'conta temporária',
	'interface-edicoes': '$1 {{PLURAL:$2|edição|edições}}',
	'interface-desde': 'desde $1',
	'interface-nivel-aviso': 'avisado: nível $1 ($2)',
	'interface-sem-resumo': 'sem resumo',
	'interface-contagem': '$1 edições seguidas',
	'interface-ores': 'ORES: dano $1%, má-fé $2%',
	'interface-sem-motivos': 'nada suspeito',
	'interface-tecla-espaco': 'Espaço',
	'interface-modo-barra': 'Barra de ações',
	'interface-modo-icones': 'Ícones (Atalaia e Ronda)',
	'interface-modo-ronda': 'Barra do Ronda',
	'interface-sem-ronda': 'Para usar a barra do Ronda aqui, instale o Ronda (versão 0.7.25 ou mais nova).',
	'interface-rotulos': 'Mostrar o nome de cada ação junto do ícone',
	'interface-personalizar-dica': 'Marque as ações que aparecem na barra, mude a ordem com as setas e clique no campo da tecla para escolher um atalho (Backspace apaga).',
	'interface-mostrar': 'Mostrar',
	'interface-acao': 'Ação',
	'interface-tecla': 'Tecla',
	'interface-subir': 'Subir',
	'interface-descer': 'Descer',
	'interface-do-ronda': 'Ronda',
	'interface-restaurar-padrao': 'Restaurar o padrão',
	'interface-erro-salvar': 'Não foi possível salvar as preferências: $1',
	'interface-salvo': 'Preferências salvas.',
	'interface-salvo-recarregar': 'Preferências salvas. Recarregue a página para aplicar todas.',
	'interface-secao-fila': 'Fila',
	'interface-secao-acoes': 'Ações',
	'interface-secao-ronda': 'Ronda',
	'interface-secao-geral': 'Geral',
	'interface-secao-aplicativo': 'Aplicativo de desktop',
	'interface-sem-login': 'Você não entrou na sua conta: dá para acompanhar a fila, mas as ações (reverter, avisar…) precisam de login.',
	'interface-entrar': 'Entrar',

	/* ---------------- Preferências ---------------- */
	'pref-intervalo': 'Segundos entre as consultas',
	'pref-limite': 'Edições pedidas por consulta',
	'pref-dominios': 'Domínios (números separados por |; vazio = todos)',
	'pref-usuarios': 'Edições de',
	'pref-usuarios-todos': 'Todos',
	'pref-usuarios-anonimos': 'Só IPs',
	'pref-usuarios-registrados': 'Só contas registradas',
	'pref-usuarios-novatos': 'IPs, contas temporárias e contas novas',
	'pref-novato': 'Conta nova: até quantas edições',
	'pref-nao-patrulhadas': 'Só edições não patrulhadas (se você puder patrulhar)',
	'pref-novas': 'Incluir criação de páginas',
	'pref-robos': 'Incluir edições de robôs',
	'pref-proprias': 'Incluir as suas edições',
	'pref-minimo': 'Pontuação mínima para entrar na fila',
	'pref-alerta': 'Notificação do sistema a partir desta pontuação (0 = nunca)',
	'pref-proxima': 'Ir para a próxima edição depois de agir',
	'pref-patrulhar': 'Marcar como patrulhada ao reverter',
	'pref-apos-vandalismo': 'Depois de reverter vandalismo',
	'pref-apos-automatico': 'Avisar no nível sugerido',
	'pref-apos-perguntar': 'Abrir o diálogo de aviso',
	'pref-apos-nunca': 'Não avisar',
	'pref-janela': 'Dias considerados para sugerir o nível do aviso',
	'pref-marca': 'Deixar a marca oculta depois de cada aviso (a mesma do Ronda)',
	'pref-confirmar': 'Confirmar aviso repetido em 24 h ou discussão editada há menos de 1 minuto',
	'pref-ronda-usar': 'Integrar com o Ronda quando ele estiver instalado',
	'pref-ronda-avisar': 'Usar o Avisar do Ronda no lugar do diálogo do Atalaia',
	'pref-ronda-botao': 'Botão Atalaia na barra do Ronda, nas outras páginas',
	'pref-simulacao': 'Modo de simulação (nada é gravado)',
	'pref-lista-branca': 'Lista branca: usuários ignorados (um por linha)',
	'pref-desktop-ronda': 'Carregar também o Ronda neste aplicativo (sem precisar do common.js)',

	/* ---------------- Ronda ---------------- */
	'ronda-avisar-aberto': 'Avisar do Ronda aberto.'
};

/* ===== Atalaia-core.js ===== */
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
 * * Atalaia[ResourceLoader|dependencies=jquery.ui,mediawiki.api,mediawiki.util,mediawiki.user,mediawiki.storage,mediawiki.notification,mediawiki.diff.styles]|Atalaia-mensagens.js|Atalaia-core.js|Atalaia-icones.js|Atalaia-catalogo.js|Atalaia-fila.js|Atalaia-acoes.js|Atalaia-interface.js|Atalaia-ronda.js|Atalaia.css
 */
/* global mw, $ */
( function () {
'use strict';

var api = new mw.Api( { parameters: { formatversion: 2 } } ),
	atalaia = window.atalaia = {
		version: '0.1.0',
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
			// A tela cheia fica em Especial:Página em branco/<pagina>
			pagina: 'Atalaia',
			// Vigilância das páginas editadas pelo Atalaia
			watchlist: 'nochange',
			fila: {
				intervalo: 8,           // segundos entre as consultas às mudanças recentes
				limite: 100,            // edições pedidas por consulta (rclimit)
				dominios: [ 0 ],        // [] = todos os domínios
				usuarios: 'todos',      // 'todos' | 'anonimos' | 'registrados' | 'novatos'
				novato: 50,             // contas com até este número de edições contam como novatas
				naoPatrulhadas: true,   // só edições não patrulhadas (para quem tem o direito patrol)
				robos: false,           // incluir edições de robôs
				proprias: false,        // incluir as suas edições
				novas: true,            // incluir criação de páginas
				minimo: 0,              // pontuação mínima para entrar na fila
				ordem: 'pontuacao',     // 'pontuacao' (como o Huggle) | 'tempo' (como o RTRC)
				maximo: 300,            // tamanho máximo da fila; as de menor pontuação saem
				alerta: 0               // pontuação que dispara notificação do sistema; 0 = nunca
			},
			// Pesos da pontuação de cada edição (veja Atalaia-fila.js)
			pontuacao: {
				dano: 60,               // × probabilidade de dano (ORES damaging)
				maFe: 30,               // × probabilidade de má-fé (1 − ORES goodfaith)
				anonimo: 15,            // IP
				temporario: 15,         // conta temporária
				novato: 10,             // conta com poucas edições
				aviso: 15,              // por nível de aviso já recebido
				remocao: 15,            // remoção de mais de 500 bytes
				nova: 5,                // criação de página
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
				vandalSummary: 'Revertidas edições de [[Special:Contribs/$2|$2]] identificadas como vandalismo',
				patrol: true,           // marcar como patrulhada ao reverter
				proxima: true           // ir para a próxima edição depois de agir
			},
			avisos: {
				janela: 30,             // dias considerados para sugerir o nível do próximo aviso
				marca: true,            // marca oculta <!-- ronda-aviso:… -->, a mesma do Ronda
				confirmar: true,        // confirmar aviso repetido em 24 h ou discussão editada há < 1 min
				// Depois de reverter vandalismo: 'automatico' (avisa no nível sugerido),
				// 'perguntar' (abre o diálogo) ou 'nunca'
				aposVandalismo: 'automatico',
				vandalismPage: 'Wikipédia:Pedidos/Notificações de vandalismo'
			},
			// Barra de ações da tela: 'icones' (ícones do Atalaia, personalizáveis) ou
			// 'ronda' (a barra do Ronda, quando ele está instalado)
			barra: {
				modo: 'icones',
				rotulos: false,         // texto junto dos ícones
				itens: null             // [ { id, ativo } ] na ordem; null = padrão do catálogo
			},
			atalhos: {},                // { idDaAcao: 'tecla' } por cima dos padrões do catálogo
			ronda: {
				usar: true,             // integrar quando o Ronda estiver instalado
				avisar: true,           // usar o Avisar do Ronda no lugar do diálogo do Atalaia
				botao: true             // botão Atalaia na barra do Ronda, nas outras páginas
			},
			listaBranca: []             // usuários cujas edições não entram na fila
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
	var largura = opts.width || 520,
		estreito = $( window ).width() < largura + 32,
		$dlg = $( '<div class="atalaia-form"></div>' ).append( opts.content );

	$dlg.dialog( {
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
			if ( opts.close ) {
				opts.close();
			}
			$dlg.dialog( 'destroy' ).remove();
		}
	} );
	return $dlg;
};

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
	atalaia.iniciando = mw.user.getRights().then( function ( rights ) {
		atalaia.rights = rights || [];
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

/* ===== Atalaia-icones.js ===== */
/**
 * Atalaia — ícones
 *
 * GERADO por ferramentas/gerar-icones.js a partir do @wikimedia/codex-icons 2.8.0
 * (licença MIT, Wikimedia Foundation; veja CREDITOS.md). Não edite à mão.
 *
 * atalaia.icones[ nome ] é o conteúdo de um <svg viewBox="0 0 20 20">;
 * atalaia.icone( nome ) devolve o elemento pronto.
 */
/* global $ */
( function ( atalaia ) {
'use strict';

atalaia.icones = {
	"reverter": "<path d=\"m9.124 4-3 3H11a6 6 0 016 6v5h-2v-5a4 4 0 00-4-4H6.124l3 3-1.414 1.414-4.707-4.707V7.293L7.71 2.586z\"/>",
	"vandalismo": "<path d=\"M19 6.4v7.199L13.6 19H6.4L1 13.599v-7.2L6.4 1h7.2zM9 14v2h2v-2zm0-9v7h2V5z\"/>",
	"boafe": "<path d=\"M11.039 3.656c2.158-2.332 5.937-2.179 7.893.318a4.99 4.99 0 01-.272 6.487L10.757 19H9.243L1.34 10.461a4.99 4.99 0 01-.272-6.487c1.956-2.497 5.735-2.65 7.893-.318L10 4.776zm6.272 1.543c-1.18-1.506-3.458-1.597-4.76-.192l-1.794 1.94H9.243l-1.795-1.94c-1.3-1.405-3.58-1.314-4.76.192a3.01 3.01 0 00.165 3.91L10 16.83l7.147-7.72a3.01 3.01 0 00.164-3.911\"/>",
	"avisar": "<path d=\"M15 9c-.82 2.33-2.39 3-5 3s-4.18-.67-5-3z\"/><path d=\"M19 16H7.352l-3.75 3H1V1h18zm-16 .918 3.375-2.7.274-.218H17V3H3z\"/><circle cx=\"6.5\" cy=\"6.5\" r=\"1.5\"/><circle cx=\"13.5\" cy=\"6.5\" r=\"1.5\"/>",
	"notificar": "<path d=\"M5 2h12v10H5v8H3V0h2zm0 8h10V4H5z\"/>",
	"patrulhar": "<path d=\"M18.154 3.837 8 16.8H6.65l-4.8-3.6 1.2-1.6 4.02 3.015 9.517-12.02z\"/>",
	"agradecer": "<path d=\"M11.039 3.656c2.158-2.332 5.937-2.179 7.893.318a4.99 4.99 0 01-.272 6.487L10.757 19H9.243L1.34 10.461a4.99 4.99 0 01-.272-6.487c1.956-2.497 5.735-2.65 7.893-.318L10 4.776z\"/>",
	"ignorar": "<path d=\"m19.254 17.84-1.414 1.414-3.64-3.64a7 7 0 01-9.15-.65L.793 10.707V9.292l3.542-3.543L.871 2.285 2.285.871zM2.914 9.999l3.55 3.55a5 5 0 006.302.63l-1.855-1.854a2.5 2.5 0 01-3.238-3.238L5.749 7.163zm4.724-6.604a7 7 0 017.311 1.64l4.258 4.257v1.415l-2.13 2.128-1.414-1.414 1.423-1.422-3.55-3.55A5 5 0 009.28 5.037z\"/>",
	"proxima": "<path d=\"M14 9.293v1.414l-5.982 6-1.415-1.414L11.896 10 6.603 4.707l1.414-1.414z\"/>",
	"anterior": "<path d=\"M13.417 4.707 8.124 10l5.293 5.293-1.414 1.414-6-6V9.293l6-6z\"/>",
	"pausar": "<path d=\"M8 15H5V5h3zm7 0h-3V5h3z\"/>",
	"continuar": "<path d=\"M16 9.5v1L6.5 16H5V4h1.5z\"/>",
	"pagina": "<path d=\"M2 0h16v20H2zm2 2v16h12V2zm2 2h3v1H6zm0 2h3v1H6zm0 2h3v1H6zm0 3h8v1H6zm0 2h8v1H6zm0 2h8v1H6zm4-11h4v5h-4z\"/>",
	"historico": "<path d=\"M10 1a9 9 0 110 18v-2a7 7 0 10-4-1.257V13h2.001L8 18l-1 1H2v-2l2.346-.001A8.97 8.97 0 011 10a9 9 0 019-9\"/><path d=\"M11 10h3v2H9V5h2z\"/>",
	"contribuicoes": "<path d=\"M1 3h18v2H1zm0 6h10v2H1zm0 6h8v2H1zm10 2v-1a3 3 0 013-3h2a3 3 0 013 3v1z\"/><circle cx=\"15\" cy=\"10\" r=\"2\"/>",
	"externo": "<path d=\"M8 7H3v10h10v-5h2v7H1V5h7z\"/><path d=\"M19.001 2 19 8h-2V4.415l-9 9L6.586 12l9-8.999L12 3V1h6.001z\"/>",
	"editar": "<path d=\"m15.4.4 4.2 4.2-3.2 3.2-4.2-4.2zM10.8 5 15 9.2l-8.6 8.6-4.5 1.5-1.2-1.2 1.5-4.5z\"/>",
	"marca": "<path d=\"M5.05 5.036a7 7 0 019.9 0l4.257 4.257v1.415l-4.258 4.256a7 7 0 01-9.9 0L.794 10.708V9.293zm8.485 1.414a5 5 0 00-7.07 0L2.915 10l3.55 3.55a5 5 0 007.07 0l3.55-3.55z\"/><circle cx=\"10\" cy=\"10\" r=\"2.5\"/>",
	"preferencias": "<path d=\"M11.835 3.505a6.7 6.7 0 011.46.603l2.362-1.18 1.414 1.415-1.18 2.361a6.7 6.7 0 01.603 1.46L19 9v2l-2.506.835a6.7 6.7 0 01-.603 1.46l1.18 2.362-1.414 1.414-2.362-1.18a6.7 6.7 0 01-1.46.603L11 19H9l-.836-2.506a6.7 6.7 0 01-1.46-.603l-2.361 1.18-1.414-1.414 1.18-2.362a6.7 6.7 0 01-.604-1.46L1 11V9l2.505-.836a6.7 6.7 0 01.603-1.46l-1.18-2.361 1.415-1.414 2.361 1.18a6.7 6.7 0 011.46-.604L9 1h2zM10 7a3 3 0 100 6 3 3 0 000-6\"/>",
	"filtro": "<path d=\"m19 3.63-6 7.71V19H7v-7.66L1 3.63V1h18zM9 10.66V17h2v-6.34L16.95 3H3.05z\"/>",
	"recarregar": "<path d=\"M10 1a8.98 8.98 0 016.999 3.343L17 2h2v5l-1 1h-5l-.001-2h2.746a7 7 0 101.184 5h2.016A9 9 0 1110 1\"/>",
	"personalizar": "<path d=\"M5 3.5h2v6H5V19H3V9.5H1v-6h2V1h2zm-2 4h2v-2H3zm8 3h2v6h-2V19H9v-2.5H7v-6h2V1h2zm-2 4h2V13H9zm8-11h2v6h-2V19h-2V9.5h-2v-6h2V1h2zm-2 4h2v-2h-2z\"/>",
	"fechar": "<path d=\"M16.707 4.707 11.414 10l5.293 5.293-1.414 1.414L10 11.414l-5.293 5.293-1.414-1.414L8.586 10 3.293 4.707l1.414-1.414L10 8.586l5.293-5.293z\"/>",
	"subir": "<path d=\"M16.414 7.71 15 9.124l-4-4V19H9V5.124l-4 4L3.586 7.71l5.707-5.707h1.414z\"/>",
	"descer": "<path d=\"M11 1v13.876l4-4 1.414 1.414-5.707 5.707H9.293L3.586 12.29 5 10.876l4 4V1z\"/>",
	"tela": "<path d=\"M3 17h5v2H1v-7h2zm16 2h-7v-2h5v-5h2zM8 3H3v5H1V1h7zm11 5h-2V3h-5V1h7z\"/>",
	"ip": "<path d=\"M8 15h4v2H8m7-9.914 3.207 3.207L17.5 12h-15l-.707-1.707L5 7.086V2h10zm-8 .828L4.914 10h10.172L13 7.914V4H7z\"/><circle cx=\"6.5\" cy=\"16\" r=\"2.5\"/><circle cx=\"13.5\" cy=\"16\" r=\"2.5\"/>",
	"temporario": "<path d=\"M9 11a7 7 0 00-1.365.133l.388 1.962A5 5 0 019 13h1v4H8v2h10v-2a6 6 0 00-6-6zm-6.867 5.635A7 7 0 002 18v1h2.75v-2h-.773zM5.11 12.18a7 7 0 00-1.93 1.93l1.662 1.113a5 5 0 011.38-1.381zM10 1c-.54 0-1.058.108-1.531.304l.765 1.847C9.47 3.054 9.727 3 10 3v4a2 2 0 01-.766-.151L8.47 8.696a4 4 0 001.844.29q.047-.002.094-.007l.04-.004.16-.02.053-.01.138-.025.076-.018.12-.027a4 4 0 00.285-.086 4.01 4.01 0 002.597-2.796 4 4 0 00-.05-2.163l-.036-.11a4.01 4.01 0 00-2.376-2.463l-.044-.017-.09-.03a4 4 0 00-.286-.086l-.12-.027q-.037-.01-.076-.018-.069-.014-.138-.024l-.053-.01-.16-.02-.04-.005q-.047-.005-.095-.007A4 4 0 0010 1M6.304 3.469a4 4 0 000 3.062l1.847-.765A2 2 0 018 5a2 2 0 01.151-.766L6.304 3.47Z\"/>",
	"novato": "<path d=\"M8 12a6 6 0 016 6v1H0v-1a6 6 0 016-6zm9-8h3v2h-3v3h-2V6h-3V4h3V1h2z\"/><circle cx=\"7\" cy=\"7\" r=\"3\"/>",
	"alerta": "<path d=\"M9.5 1h1L19 17.2V19H1v-1.8zM9 7v6h2V7zm0 8v2h2v-2z\"/>",
	"nova": "<path d=\"M11 9h3v2h-3v3H9v-3H6V9h3V6h2z\"/><path d=\"M18 0v20H2V0zM4 2v16h12V2z\"/>",
	"robo": "<path d=\"M9 3h2v2h5.5A2.5 2.5 0 0119 7.5V15h-7v2h4a1 1 0 011 1v2H3v-2a1 1 0 011-1h4v-2H1V7.5A2.5 2.5 0 013.5 5H9M5.5 9a1.5 1.5 0 100 3 1.5 1.5 0 000-3m9 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3\"/><circle cx=\"10\" cy=\"2\" r=\"2\"/>",
	"ronda-reverter": "<path d=\"m9.124 4-3 3H11a6 6 0 016 6v5h-2v-5a4 4 0 00-4-4H6.124l3 3-1.414 1.414-4.707-4.707V7.293L7.71 2.586z\"/>",
	"ronda-avisar": "<path d=\"M15 9c-.82 2.33-2.39 3-5 3s-4.18-.67-5-3z\"/><path d=\"M19 16H7.352l-3.75 3H1V1h18zm-16 .918 3.375-2.7.274-.218H17V3H3z\"/><circle cx=\"6.5\" cy=\"6.5\" r=\"1.5\"/><circle cx=\"13.5\" cy=\"6.5\" r=\"1.5\"/>",
	"ronda-info": "<path d=\"M10 1a9 9 0 110 18 9 9 0 010-18M8 9v2h1v2H8v2h4v-2h-1V9zm1-4v2h2V5z\"/>",
	"ronda-listar": "<path d=\"M1 3h2v2H1zm0 6h2v2H1zm0 6h2v2H1zM5 3h14v2H5zm0 6h14v2H5zm0 6h14v2H5z\"/>",
	"ronda-manutencao": "<path d=\"m19.914 11.503-8.413 8.414L.004 8.414.003 1l1-1h7.415zM2.003 7.587l9.497 9.502 5.585-5.587-9.496-9.501L2.003 2z\"/><circle cx=\"5.5\" cy=\"5.5\" r=\"1.5\"/>",
	"ronda-eliminacao": "<path d=\"M11 16H9v-2h2zM10 4c1.015 0 1.794.425 2.302 1.031.48.575.698 1.287.698 1.892 0 .915-.36 1.525-.799 1.984-.19.2-.408.382-.56.514a4 4 0 00-.403.389c-.159.185-.238.519-.238 1.164V12H9v-1.026c0-.645.04-1.671.72-2.465.21-.246.432-.444.61-.598.193-.168.316-.271.426-.386.162-.17.244-.306.244-.602 0-.164-.07-.415-.232-.609C10.63 6.152 10.41 6 10 6c-.604 0-1 .476-1 1v.5H7V7c0-1.476 1.144-3 3-3\"/><path d=\"M18 20H2V0h16zM4 18h12V2H4z\"/>",
	"ronda-mover": "<path d=\"M13 3.5V4h-2v5h5V7h.5l3 3-3 3H16v-2h-5v5h2v.5l-3 3-3-3V16h2v-5H4v2h-.5l-3-3 3-3H4v2h5V4H7v-.5l3-3z\"/>",
	"ronda-redirecionar": "<path d=\"M18 20H2V0h16zM4 2c0 2.393.483 4.507 1.661 6.007 1.002 1.274 2.605 2.229 5.188 2.445L8.896 8.5l1.414-1.414 3.708 3.707v1.414l-3.708 3.707L8.896 14.5l2.038-2.038c-3.16-.211-5.396-1.374-6.845-3.219L4 9.123V18h12V2z\"/>",
	"ronda-esboco": "<path d=\"M3 1h2v2H3zm0 4h2v2H3zm0 4h2v2H3zm0 4h2v2H3zm0 4h2v2H3zm4 0h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2zM7 1h2v2H7zm4 0h2v2h-2zm4 8h2v2h-2zm0 4h2v2h-2zm1.661-7.404-5.375 5.376-.096.039-1.767.707-.65-.65.706-1.768.04-.096 5.375-5.376zm2.829-2.828-1.414 1.414-1.767-1.768L17.723 1z\"/>",
	"ronda-fusao": "<path d=\"M7.883 9.5h8.082l-1.589-1.679 1.452-1.375L19 9.813v1.38l-3.183 3.32-1.441-1.385 1.565-1.628H7.883l-5.457 4.912-1.338-1.486L6.005 10.5 1.088 6.074l1.338-1.486z\"/>",
	"ronda-busca": "<path d=\"M8 1a7 7 0 015.605 11.191l5.102 5.102-1.414 1.414-5.102-5.102A7 7 0 118 1m0 2a5 5 0 100 10A5 5 0 008 3\"/>",
	"ronda-petscan": "<path d=\"M18 20H2V0h16zM4 18h12v-4H4zm0-6h12V8H4zm0-6h12V2H4z\"/><circle cx=\"7\" cy=\"4\" r=\"1\"/><circle cx=\"7\" cy=\"10\" r=\"1\"/><circle cx=\"7\" cy=\"16\" r=\"1\"/>",
	"ronda-pedido": "<path d=\"M11 12H9v-2h2zm0-3H9V4h2z\"/><path d=\"M19 16H7.352l-3.75 3H1V1h18zm-16 .918 3.375-2.7.274-.218H17V3H3z\"/>",
	"ronda-naoassinou": "<path d=\"M19 19H1v-2h18zM14.267.517a2.53 2.53 0 011.364.599c.648.554.954 1.34 1.068 1.898l.066.28c.308 1.475.325 4.111-1.62 6.69-.915 1.213-1.906 2.002-2.899 2.522.211.248.456.454.737.609.357.197 1.492.49 2.572-.405.46-.381.96-.645 1.497-.7a1.9 1.9 0 011.419.425c.652.528.921 1.38 1.013 1.887l.178.984-1.968.356-.178-.985a2 2 0 00-.139-.443.8.8 0 00-.147-.226c-.054.015-.186.066-.4.243-1.873 1.552-3.939 1.097-4.813.614a4.8 4.8 0 01-1.72-1.64c-.592.141-1.166.221-1.705.27l-.996.093-.184-1.992.996-.092c.356-.033.718-.08 1.082-.15-.356-1.31-.378-2.66-.294-3.591.084-1.003.33-2.417.809-3.711.46-1.24 1.235-2.649 2.553-3.23.588-.26 1.162-.368 1.709-.305m-.23 1.988c-.123-.014-.337-.002-.67.145-.53.234-1.062.95-1.487 2.097-.404 1.089-.62 2.322-.692 3.188v.008a8.7 8.7 0 00.2 2.751c.741-.402 1.471-1.001 2.16-1.914 1.617-2.143 1.467-4.288 1.215-5.265l-.01-.036-.006-.036c-.052-.29-.208-.63-.416-.807a.53.53 0 00-.295-.131ZM6.414 11l-1.5 1.5 1.5 1.5L5 15.414l-1.5-1.5-1.5 1.5L.586 14l1.5-1.5-1.5-1.5L2 9.586l1.5 1.5 1.5-1.5z\"/>",
	"ronda-admin-eliminacao": "<path d=\"M10 0a3 3 0 013 3v1h5v2h-2v14H4V6H2V4h5V3a3 3 0 013-3M6 18h8V6H6zm4-16a1 1 0 00-1 1v1h2V3a1 1 0 00-1-1\"/>",
	"ronda-admin-desligar": "<path d=\"m19.254 17.84-1.414 1.414-5.59-5.59-.277.07a4.35 4.35 0 01-4.002-1.175l-.707-.707 1.535-1.64-1.432-1.43q-.045.038-.088.08L4.353 11.81a2.726 2.726 0 003.842 3.867l.046-.046.715-.7 1.4 1.43-.761.744A4.726 4.726 0 012.934 10.4L5.86 7.453l.09-.088-5.08-5.08L2.285.871zm-8.85-14.944A4.725 4.725 0 0117.065 9.6l-1.606 1.616-1.414-1.414 1.601-1.612a2.726 2.726 0 00-3.842-3.867l-.047.045-.714.7-1.4-1.428.714-.7.047-.045Z\"/>",
	"ronda-admin-protecao": "<path d=\"M11 15H9v-3h2z\"/><path d=\"M10 1a4 4 0 014 4v3h3v11H3V8h3V5a4 4 0 014-4M5 17h10v-7H5zm5-14a2 2 0 00-2 2v3h4V5a2 2 0 00-2-2\"/>",
	"ronda-admin-bloqueio": "<path d=\"m19.254 17.84-1.414 1.414-2.224-2.224A9 9 0 012.97 4.383L.87 2.285 2.285.871zM4.394 5.808a7 7 0 009.798 9.798L12.585 14H6v-1.125c0-1.487 1.173-2.702 2.658-2.803zM10 1a9 9 0 018.122 12.88l-1.528-1.528a7 7 0 00-8.946-8.946l-1.529-1.53A9 9 0 0110 1.001Z\"/><path d=\"M10 5c1.105 0 2 .881 2 1.969 0 .235-.044.459-.121.668l-2.53-2.53Q9.659 5.002 10 5\"/>",
	"ronda-admin-restaurar": "<path d=\"m19.254 17.84-1.414 1.414-1.84-1.84V20H4V6H2V4h.586L.87 2.285 2.285.871zM6 18h8v-2.586l-8-8zm4-18a3 3 0 013 3v1h5v2h-2v5.758l-2-2V6h-3.758L7.01 2.768A3 3 0 0110 0m0 2a1 1 0 00-1 1v1h2V3a1 1 0 00-1-1\"/>",
	"ronda-admin-lote": "<path d=\"M14 17h-4v-2h4zm2.404-13.163L6.22 16.8H4.9L.1 13.2l1.2-1.6 4.02 3.015 9.517-12.02zM17 13h-4v-2h4zm3-4h-4V7h4z\"/>",
	"ronda-atalaia": "<path d=\"M5.05 5.036a7 7 0 019.9 0l4.257 4.257v1.415l-4.258 4.256a7 7 0 01-9.9 0L.794 10.708V9.293zm8.485 1.414a5 5 0 00-7.07 0L2.915 10l3.55 3.55a5 5 0 007.07 0l3.55-3.55z\"/><circle cx=\"10\" cy=\"10\" r=\"2.5\"/>",
	"ronda": "<path d=\"M8 3a1 1 0 002 0V1h7v6a3 3 0 110 6v6H1V1h7zM3 17h12v-6h2a1 1 0 100-2h-2V3h-3a3 3 0 11-6 0H3z\"/>"
};

}( window.atalaia ) );

/* ===== Atalaia-catalogo.js ===== */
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

/* ===== Atalaia-fila.js ===== */
/**
 * Atalaia — fila de edições
 *
 * Consulta as mudanças recentes pela API do próprio wiki (list=recentchanges, com
 * as pontuações da extensão ORES), a cada poucos segundos, como o RTRC. Cada edição
 * ganha uma pontuação, como no Huggle, e entra numa fila ordenada pela pontuação
 * (ou pelo horário). Edições seguidas do mesmo usuário na mesma página viram uma
 * só entrada, com o diff acumulado; uma edição de outra pessoa na mesma página
 * substitui a anterior (que deixou de ser a atual).
 *
 * Funções puras (testadas em tests/fila.test.js): atalaia.fila.parametros,
 * normalizar, pontuar, passa, juntar e o construtor Fila.
 * Rede: atalaia.fila.Consulta e atalaia.fila.usuarios.
 *
 * A pt.wikipedia bloqueia, pela política de segurança (CSP), a maior parte dos
 * domínios externos; por isso não usamos o EventStreams: a API do wiki é sempre
 * permitida e já traz o ORES e o estado de patrulha.
 */
( function ( atalaia ) {
'use strict';

/* ================================================================== *
 * Funções puras
 * ================================================================== */

/**
 * Parâmetros de list=recentchanges para a configuração da fila.
 * @param {Object} cfg atalaia.config.fila
 * @param {Object} opts { patrol: boolean, eu: string, desde: timestamp|null, ores: boolean }
 */
function parametros( cfg, opts ) {
	var show = [],
		p = {
			action: 'query',
			list: 'recentchanges',
			rcprop: 'title|ids|sizes|flags|user|timestamp|comment|parsedcomment|tags' +
				( opts.ores !== false ? '|oresscores' : '' ) + ( opts.patrol ? '|patrolled' : '' ),
			rctype: cfg.novas ? 'edit|new' : 'edit',
			rclimit: Math.max( 1, Math.min( 500, Number( cfg.limite ) || 100 ) ),
			rcdir: 'older'
		},
		dominios = [].concat( cfg.dominios === undefined ? [] : cfg.dominios )
			.join( '|' ).split( '|' ).filter( function ( d ) {
				return String( d ).trim() !== '';
			} );

	if ( dominios.length ) {
		p.rcnamespace = dominios.join( '|' );
	}
	if ( !cfg.robos ) {
		show.push( '!bot' );
	}
	if ( cfg.naoPatrulhadas && opts.patrol ) {
		show.push( '!patrolled' );
	}
	if ( cfg.usuarios === 'anonimos' ) {
		show.push( 'anon' );
	} else if ( cfg.usuarios === 'registrados' ) {
		show.push( '!anon' );
	}
	if ( show.length ) {
		p.rcshow = show.join( '|' );
	}
	if ( !cfg.proprias && opts.eu ) {
		p.rcexcludeuser = opts.eu;
	}
	if ( opts.desde ) {
		p.rcend = opts.desde;
	}
	return p;
}

/** Probabilidade "true" de um modelo do ORES, ou null */
function prob( scores, modelo ) {
	var s = scores && scores[ modelo ];

	return s && typeof s[ 'true' ] === 'number' ? s[ 'true' ] : null;
}

/** Entrada de list=recentchanges → item da fila */
function normalizar( rc ) {
	var usuario = rc.user || '',
		temp = atalaia.ehTemporario( usuario ),
		patrulhada = null;

	if ( rc.patrolled === true || rc.autopatrolled === true ) {
		patrulhada = true;
	} else if ( rc.unpatrolled === true ) {
		patrulhada = false;
	}

	return {
		rcid: rc.rcid,
		revid: rc.revid,
		oldRevid: rc.type === 'new' ? 0 : ( rc.old_revid || 0 ),
		pagina: rc.title,
		ns: rc.ns,
		usuario: usuario,
		oculto: !!rc.userhidden,
		anonimo: !!rc.anon && !temp,
		temporario: temp,
		novo: rc.type === 'new',
		menor: !!rc.minor,
		robo: !!rc.bot,
		tamanho: rc.newlen || 0,
		delta: ( rc.newlen || 0 ) - ( rc.oldlen || 0 ),
		resumo: rc.comment || '',
		resumoHtml: rc.parsedcomment || '',
		horario: rc.timestamp,
		etiquetas: rc.tags || [],
		patrulhada: patrulhada,
		ores: { dano: prob( rc.oresscores, 'damaging' ), boaFe: prob( rc.oresscores, 'goodfaith' ) },
		contagem: 1,
		revids: [ rc.revid ],
		rcids: [ rc.rcid ]
	};
}

function pct( p ) {
	return Math.round( p * 100 );
}

/**
 * Pontuação de uma edição (maior = mais suspeita) e os motivos, para mostrar.
 * @param {Object} item
 * @param {Object|null} info { editcount, registration, groups } da conta, se conhecida
 * @param {Object} pesos atalaia.config.pontuacao
 * @param {number} [nivel] Maior nível de aviso já recebido (0 = nenhum)
 * @param {number} [novato] Limite de edições de uma conta novata
 * @return {Object} { pontos, motivos: [ texto ] }
 */
function pontuar( item, info, pesos, nivel, novato ) {
	var p = 0,
		motivos = [],
		etq = pesos.etiquetas || {};

	if ( item.ores.dano !== null ) {
		p += item.ores.dano * pesos.dano;
		if ( item.ores.dano >= 0.5 ) {
			motivos.push( atalaia.msg( 'fila-motivo-dano', pct( item.ores.dano ) ) );
		}
	}
	if ( item.ores.boaFe !== null ) {
		p += ( 1 - item.ores.boaFe ) * pesos.maFe;
		if ( item.ores.boaFe < 0.5 ) {
			motivos.push( atalaia.msg( 'fila-motivo-ma-fe', pct( 1 - item.ores.boaFe ) ) );
		}
	}
	if ( item.anonimo ) {
		p += pesos.anonimo;
		motivos.push( atalaia.msg( 'fila-motivo-ip' ) );
	} else if ( item.temporario ) {
		p += pesos.temporario;
		motivos.push( atalaia.msg( 'fila-motivo-temporario' ) );
	} else if ( info && typeof info.editcount === 'number' && info.editcount <= ( novato === undefined ? 50 : novato ) ) {
		p += pesos.novato;
		motivos.push( atalaia.msg( 'fila-motivo-novato', info.editcount ) );
	}
	if ( nivel > 0 ) {
		p += nivel * pesos.aviso;
		motivos.push( atalaia.msg( 'fila-motivo-avisado', nivel ) );
	}
	if ( item.delta <= -500 ) {
		p += pesos.remocao;
		motivos.push( atalaia.msg( 'fila-motivo-remocao', -item.delta ) );
	}
	if ( item.novo ) {
		p += pesos.nova;
	}
	item.etiquetas.forEach( function ( t ) {
		if ( typeof etq[ t ] === 'number' ) {
			p += etq[ t ];
			if ( etq[ t ] >= 10 ) {
				motivos.push( atalaia.msg( 'fila-motivo-etiqueta', t ) );
			}
		}
	} );

	return { pontos: Math.max( 0, Math.round( p ) ), motivos: motivos };
}

/**
 * A edição entra na fila? (filtros que a API não faz sozinha)
 * @param {Object} item
 * @param {Object|null} info
 * @param {Object} cfg atalaia.config.fila
 * @param {Object} opts { eu, listaBranca: [] }
 */
function passa( item, info, cfg, opts ) {
	if ( !item.revid || item.oculto ) {
		return false;
	}
	if ( !cfg.proprias && item.usuario === opts.eu ) {
		return false;
	}
	if ( !cfg.robos && item.robo ) {
		return false;
	}
	if ( ( opts.listaBranca || [] ).indexOf( item.usuario ) !== -1 ) {
		return false;
	}
	if ( cfg.usuarios === 'novatos' && !item.anonimo && !item.temporario ) {
		return !!info && typeof info.editcount === 'number' && info.editcount <= cfg.novato;
	}
	return true;
}

/** Junta duas edições seguidas do mesmo usuário na mesma página (b é a mais nova) */
function juntar( a, b ) {
	var etiquetas = a.etiquetas.slice();

	b.etiquetas.forEach( function ( t ) {
		if ( etiquetas.indexOf( t ) === -1 ) {
			etiquetas.push( t );
		}
	} );
	return $.extend( {}, b, {
		oldRevid: a.oldRevid,
		novo: a.novo || b.novo,
		delta: a.delta + b.delta,
		contagem: a.contagem + b.contagem,
		revids: a.revids.concat( b.revids ),
		rcids: a.rcids.concat( b.rcids ),
		etiquetas: etiquetas,
		ores: {
			dano: Math.max( a.ores.dano === null ? -1 : a.ores.dano, b.ores.dano === null ? -1 : b.ores.dano ),
			boaFe: Math.min( a.ores.boaFe === null ? 2 : a.ores.boaFe, b.ores.boaFe === null ? 2 : b.ores.boaFe )
		},
		pontos: Math.max( a.pontos || 0, b.pontos || 0 ),
		motivos: ( b.motivos || [] ).concat( ( a.motivos || [] ).filter( function ( m ) {
			return ( b.motivos || [] ).indexOf( m ) === -1;
		} ) )
	} );
}

function corrigirOres( item ) {
	if ( item.ores.dano === -1 ) {
		item.ores.dano = null;
	}
	if ( item.ores.boaFe === 2 ) {
		item.ores.boaFe = null;
	}
	return item;
}

/**
 * Fila de edições.
 * @param {Object} opts { ordem: 'pontuacao' | 'tempo', maximo, minimo }
 */
function Fila( opts ) {
	this.opts = $.extend( { ordem: 'pontuacao', maximo: 300, minimo: 0 }, opts );
	this.itens = [];
	this.vistos = {};
}

Fila.prototype.posicao = function ( pagina ) {
	var i;

	for ( i = 0; i < this.itens.length; i++ ) {
		if ( this.itens[ i ].pagina === pagina ) {
			return i;
		}
	}
	return -1;
};

/**
 * Acrescenta edições (em qualquer ordem; são tratadas da mais antiga para a mais nova).
 * Cada item já deve ter .pontos (atalaia.fila.pontuar).
 * @return {Object} { novos: n, removidos: [ páginas que saíram porque outra pessoa editou ] }
 */
Fila.prototype.adicionar = function ( itens ) {
	var self = this,
		res = { novos: 0, removidos: [] };

	itens.slice().sort( function ( a, b ) {
		return a.revid - b.revid;
	} ).forEach( function ( n ) {
		var i = self.posicao( n.pagina ),
			ex = i === -1 ? null : self.itens[ i ];

		if ( self.vistos[ n.revid ] ) {
			return;
		}
		if ( ex && n.revid <= ex.revid ) {
			return;
		}
		if ( ex && ex.usuario === n.usuario ) {
			self.itens[ i ] = corrigirOres( juntar( ex, n ) );
			return;
		}
		if ( ex ) {
			self.itens.splice( i, 1 );
			res.removidos.push( ex.pagina );
		}
		if ( ( n.pontos || 0 ) >= self.opts.minimo ) {
			self.itens.push( n );
			res.novos++;
		}
	} );
	this.ordenar();
	if ( this.itens.length > this.opts.maximo ) {
		this.itens.length = this.opts.maximo;
	}
	return res;
};

Fila.prototype.ordenar = function () {
	var porTempo = this.opts.ordem === 'tempo';

	this.itens.sort( function ( a, b ) {
		var t = String( b.horario ).localeCompare( String( a.horario ) ) || b.revid - a.revid;

		return porTempo ? t : ( b.pontos || 0 ) - ( a.pontos || 0 ) || t;
	} );
};

/** Tira da fila e marca as versões como vistas (não voltam) */
Fila.prototype.tirar = function ( item ) {
	var self = this,
		i = this.posicao( item.pagina );

	( item.revids || [ item.revid ] ).forEach( function ( r ) {
		self.vistos[ r ] = true;
	} );
	if ( i !== -1 && this.itens[ i ].revid <= item.revid ) {
		this.itens.splice( i, 1 );
	}
};

Fila.prototype.removerUsuario = function ( usuario ) {
	var antes = this.itens.length;

	this.itens = this.itens.filter( function ( it ) {
		return it.usuario !== usuario;
	} );
	return antes - this.itens.length;
};

Fila.prototype.primeiro = function () {
	return this.itens[ 0 ] || null;
};

Fila.prototype.tamanho = function () {
	return this.itens.length;
};

/* ================================================================== *
 * Rede
 * ================================================================== */

var cacheUsuarios = {};

/**
 * Dados das contas registradas (edições, registro, grupos), em lotes de 50, com cache.
 * @param {string[]} nomes
 * @return {jQuery.Promise} resolve com { nome: info }
 */
function usuarios( nomes ) {
	var faltam = nomes.filter( function ( n, i ) {
			return n && nomes.indexOf( n ) === i && !cacheUsuarios[ n ] && !atalaia.ehIP( n );
		} ),
		lotes = [],
		i;

	for ( i = 0; i < faltam.length; i += 50 ) {
		lotes.push( faltam.slice( i, i + 50 ) );
	}
	return $.when.apply( $, lotes.map( function ( lote ) {
		return atalaia.api.get( {
			action: 'query',
			list: 'users',
			ususers: lote.join( '|' ),
			usprop: 'editcount|registration|groups'
		} ).then( function ( d ) {
			( ( d.query && d.query.users ) || [] ).forEach( function ( u ) {
				cacheUsuarios[ u.name ] = {
					editcount: typeof u.editcount === 'number' ? u.editcount : null,
					registration: u.registration || null,
					groups: u.groups || []
				};
			} );
		}, function () {
			return $.Deferred().resolve().promise(); // sem os dados, a fila continua
		} );
	} ) ).then( function () {
		var res = {};

		nomes.forEach( function ( n ) {
			res[ n ] = cacheUsuarios[ n ] || null;
		} );
		return res;
	} );
}

/**
 * Consulta periódica às mudanças recentes.
 * @param {Function} aoChegar function ( itens normalizados, com .info )
 * @param {Object} [opts] { erro: function ( mensagem ) }
 */
function Consulta( aoChegar, opts ) {
	this.aoChegar = aoChegar;
	this.opts = opts || {};
	this.desde = null;
	this.rcids = {};
	this.pausada = false;
	this.parada = true;
	this.falhas = 0;
	this.ores = true;
	this.timer = null;
}

Consulta.prototype.iniciar = function () {
	if ( !this.parada ) {
		return;
	}
	this.parada = false;
	this.ciclo();
};

Consulta.prototype.parar = function () {
	this.parada = true;
	clearTimeout( this.timer );
};

Consulta.prototype.pausar = function ( valor ) {
	this.pausada = valor === undefined ? !this.pausada : !!valor;
	if ( !this.pausada && !this.parada ) {
		clearTimeout( this.timer );
		this.ciclo();
	}
	return this.pausada;
};

Consulta.prototype.agendar = function () {
	var self = this,
		espera = Math.max( 3, Number( atalaia.config.fila.intervalo ) || 8 ) * 1000 *
			( this.falhas ? Math.min( Math.pow( 2, this.falhas ), 8 ) : 1 );

	clearTimeout( this.timer );
	if ( !this.parada ) {
		this.timer = setTimeout( function () {
			self.ciclo();
		}, espera );
	}
};

Consulta.prototype.ciclo = function () {
	var self = this;

	if ( this.parada || this.pausada || this.ocupada ) {
		return;
	}
	this.ocupada = true;
	this.buscar().then( function ( itens ) {
		self.falhas = 0;
		if ( itens.length && !self.parada ) {
			self.aoChegar( itens );
		}
	}, function ( msg ) {
		self.falhas++;
		if ( self.opts.erro ) {
			self.opts.erro( msg );
		}
	} ).always( function () {
		self.ocupada = false;
		self.agendar();
	} );
};

/** Uma consulta: as edições novas desde a última, normalizadas e com os dados das contas */
Consulta.prototype.buscar = function () {
	var self = this,
		cfg = atalaia.config.fila,
		params = parametros( cfg, {
			patrol: atalaia.can( 'patrol' ),
			eu: mw.config.get( 'wgUserName' ),
			desde: this.desde,
			ores: this.ores
		} );

	return atalaia.api.get( params ).then( function ( d ) {
		var lista = ( d.query && d.query.recentchanges ) || [],
			itens = [];

		lista.forEach( function ( rc ) {
			if ( !self.rcids[ rc.rcid ] ) {
				self.rcids[ rc.rcid ] = true;
				itens.push( normalizar( rc ) );
			}
			if ( !self.desde || rc.timestamp > self.desde ) {
				self.desde = rc.timestamp;
			}
		} );
		return usuarios( itens.filter( function ( it ) {
			return !it.anonimo && !it.temporario;
		} ).map( function ( it ) {
			return it.usuario;
		} ) ).then( function ( infos ) {
			itens.forEach( function ( it ) {
				it.info = infos[ it.usuario ] || null;
			} );
			return itens;
		} );
	}, function ( codigo, dados ) {
		// Wiki sem a extensão ORES: tenta de novo sem as pontuações
		if ( self.ores && /oresscores/.test( JSON.stringify( dados || {} ) ) ) {
			self.ores = false;
			return self.buscar();
		}
		return $.Deferred().reject( atalaia.erro( codigo, dados ) ).promise();
	} );
};

atalaia.fila = {
	parametros: parametros,
	normalizar: normalizar,
	pontuar: pontuar,
	passa: passa,
	juntar: function ( a, b ) {
		return corrigirOres( juntar( a, b ) );
	},
	Fila: Fila,
	Consulta: Consulta,
	usuarios: usuarios,
	cacheUsuarios: cacheUsuarios
};

}( window.atalaia ) );

/* ===== Atalaia-acoes.js ===== */
/**
 * Atalaia — ações
 *
 * Operações sobre a edição em análise e o registro das ações da barra:
 * - reverter (rollback para vandalismo, com o direito; senão desfaz até a última
 *   versão de outra pessoa), reverter de boa-fé (pede o motivo);
 * - avisar, com o nível sugerido pelos avisos anteriores. As marcas ocultas e os
 *   resumos são os mesmos do Ronda, e o nível é reconhecido entre as duas
 *   ferramentas; com o Ronda instalado, o Avisar dele pode ser usado no lugar;
 * - notificar vandalismo (WP:Pedidos/Notificações de vandalismo, com o modelo /Padrão);
 * - marcar como patrulhada, agradecer, ignorar o usuário e navegar.
 *
 * Funções puras (tests/acoes.test.js): atalaia.reversao.plano / resumo,
 * atalaia.avisos.anterior / maior / sugerir / montar / resumo / confirmacoes,
 * atalaia.pedido.montar.
 */
( function ( atalaia ) {
'use strict';

var DIA = 864e5,
	NIVEL_PALAVRA = { 2: 'Segundo ', 3: 'Terceiro ' },
	ASSINATURA = '~~' + '~~';

function cfgAvisos() {
	return atalaia.config.avisos;
}

/* ================================================================== *
 * Funções puras
 * ================================================================== */

/**
 * Plano da reversão a partir das revisões (da mais nova para a mais antiga),
 * como a reversão rápida do Ronda: a última edição tem de ser do usuário, e volta-se
 * à última versão de outra pessoa.
 * @return {Object} { ok, motivo, contagem, boa, ultima }
 */
function plano( revs, usuario ) {
	var i = 0;

	if ( !revs.length ) {
		return { ok: false, motivo: atalaia.msg( 'acoes-sem-revisoes' ) };
	}
	if ( revs[ 0 ].user !== usuario ) {
		return { ok: false, motivo: atalaia.msg( 'acoes-outra-pessoa-editou', revs[ 0 ].user || atalaia.msg( 'acoes-nome-oculto' ), usuario ) };
	}
	while ( i < revs.length && revs[ i ].user === usuario ) {
		i++;
	}
	if ( i >= revs.length ) {
		return { ok: false, motivo: revs.length >= 50 ?
			atalaia.msg( 'acoes-muitas-edicoes', usuario ) :
			atalaia.msg( 'acoes-todas-do-usuario', usuario ) };
	}
	return { ok: true, contagem: i, boa: revs[ i ], ultima: revs[ 0 ] };
}

function resumoReversao( tpl, restaurado, usuario, revid, motivo ) {
	return tpl.replace( /\$1/g, atalaia.literal( restaurado ) )
		.replace( /\$2/g, atalaia.literal( usuario ) )
		.replace( /\$3/g, atalaia.literal( revid ) )
		.replace( /\$4/g, atalaia.literal( motivo ) )
		.replace( /:\s*$/, '' );
}

function normal( s ) {
	return String( s || '' ).replace( /\s+/g, ' ' ).trim().toLowerCase();
}

function escapar( s ) {
	return s.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' );
}

function hoje( agora ) {
	return new Date( agora || Date.now() ).toISOString().slice( 0, 10 );
}

function codigo( aviso, nivel ) {
	return aviso.levels ? aviso.levels[ nivel ] : aviso.code;
}

function preencher( cod, valores ) {
	return cod.replace( /\$([a-z]+)/g, function ( tudo, k ) {
		return Object.prototype.hasOwnProperty.call( valores, k ) ? String( valores[ k ] ) : tudo;
	} ).replace( /(?:\|\s*(?:\w+\s*=\s*)?)+$/, '' );
}

/** Resumo do aviso: nível 1 = summary; 2 e 3 = "Segundo/Terceiro aviso…" (como no Ronda e no DiffTools) */
function resumoAviso( aviso, nivel ) {
	return aviso.levels && NIVEL_PALAVRA[ nivel ] ?
		NIVEL_PALAVRA[ nivel ] + aviso.summary.charAt( 0 ).toLowerCase() + aviso.summary.slice( 1 ) :
		aviso.summary;
}

/** A mesma marca oculta do Ronda: <!-- ronda-aviso:<id>:<nível>:<data> --> */
function marca( aviso, nivel, data ) {
	return '<!-- ronda-aviso:' + aviso.id + ( aviso.levels ? ':' + nivel : '' ) + ':' + data + ' -->';
}

/**
 * Wikitexto de um aviso.
 * @param {Object} aviso Item de atalaia.catalogo.avisos
 * @param {number|null} nivel
 * @param {Object} valores { pagina }
 * @param {Object} [opts] { marca: boolean, data: 'AAAA-MM-DD' }
 */
function montar( aviso, nivel, valores, opts ) {
	var v = $.extend( { nivel: nivel || '' }, valores ),
		texto = '{{subst:' + preencher( codigo( aviso, nivel ), v ) + '}}';

	if ( aviso.sign !== false ) {
		texto += ' ' + ASSINATURA;
	}
	if ( opts && opts.marca ) {
		texto += ' ' + marca( aviso, nivel, opts.data || hoje() );
	}
	return texto;
}

/**
 * Maior aviso desta série dentro da janela: pelas marcas ocultas (do Ronda ou do
 * Atalaia) e pelos resumos de edição da discussão ("Segundo aviso sobre…").
 * @return {Object|null} { nivel, horario, fonte: 'marca' | 'resumo' }
 */
function anterior( aviso, revisoes, texto, agora, dias ) {
	var m, re,
		melhor = null,
		desde = agora - dias * DIA,
		base = normal( aviso.summary ),
		agulhas = ( aviso.match || [] ).map( normal );

	if ( !aviso.levels ) {
		return null;
	}

	function considerar( nivel, horario, fonte ) {
		if ( isNaN( horario ) || horario < desde || horario > agora + DIA ) {
			return;
		}
		if ( !melhor || nivel > melhor.nivel || ( nivel === melhor.nivel && horario > melhor.horario ) ) {
			melhor = { nivel: nivel, horario: horario, fonte: fonte };
		}
	}

	re = new RegExp( '<!-- ronda-aviso:' + escapar( aviso.id ) + '(?::(\\d))?:(\\d{4}-\\d{2}-\\d{2}) -->', 'g' );
	while ( ( m = re.exec( texto || '' ) ) ) {
		considerar( Number( m[ 1 ] || 1 ), Date.parse( m[ 2 ] + 'T12:00:00Z' ), 'marca' );
	}

	( revisoes || [] ).forEach( function ( r ) {
		var horario = Date.parse( r.timestamp );

		String( r.comment || '' ).split( ';' ).forEach( function ( parte ) {
			var p = normal( parte ).replace( /^bem[ -]?vindo\s*\+\s*/, '' ),
				nivel = /^segundo /.test( p ) ? 2 : /^terceiro /.test( p ) ? 3 : 1,
				nucleo = nivel > 1 ? p.replace( /^(segundo|terceiro) /, '' ) : p;

			if ( nucleo === base || agulhas.some( function ( a ) {
				return p.indexOf( a ) !== -1;
			} ) ) {
				considerar( nivel, horario, 'resumo' );
			}
		} );
	} );
	return melhor;
}

/**
 * O maior nível recebido em qualquer série (para a ficha do usuário e a pontuação).
 * @return {Object} { nivel: 0..3, aviso: item | null, horario }
 */
function maior( revisoes, texto, agora, dias ) {
	var res = { nivel: 0, aviso: null, horario: 0 };

	atalaia.catalogo.avisos.forEach( function ( a ) {
		var p = anterior( a, revisoes, texto, agora, dias );

		if ( p && ( p.nivel > res.nivel || ( p.nivel === res.nivel && p.horario > res.horario ) ) ) {
			res = { nivel: p.nivel, aviso: a, horario: p.horario };
		}
	} );
	return res;
}

/** Próximo nível; depois do 3º, sugere notificar vandalismo */
function sugerir( prev ) {
	if ( !prev ) {
		return { nivel: 1, notificar: false };
	}
	if ( prev.nivel >= 3 ) {
		return { nivel: 3, notificar: true };
	}
	return { nivel: prev.nivel + 1, notificar: false };
}

/**
 * Confirmações antes de avisar, como no Ronda e no Twinkle: o mesmo aviso nas
 * últimas 24 h, ou a discussão editada no último minuto.
 * @return {string[]}
 */
function confirmacoes( aviso, disc, agora ) {
	var res = [],
		ultima = disc.revisoes && disc.revisoes[ 0 ],
		base = normal( aviso.summary ),
		recente = aviso.levels ?
			anterior( aviso, disc.revisoes, disc.texto, agora, 1 ) :
			( disc.revisoes || [] ).some( function ( r ) {
				return Date.parse( r.timestamp ) > agora - DIA && normal( r.comment ).indexOf( base ) !== -1;
			} );

	if ( recente ) {
		res.push( atalaia.msg( 'acoes-aviso-repetido', aviso.label ) );
	}
	if ( ultima && Date.parse( ultima.timestamp ) > agora - 60000 ) {
		res.push( atalaia.msg( 'acoes-discussao-recente', ultima.user || '?' ) );
	}
	return res;
}

/**
 * Pedido em WP:Pedidos/Notificações de vandalismo a partir do modelo /Padrão da
 * página (o mesmo método do Ronda). Sem modelo, uma seção simples.
 */
function montarPedido( modelo, usuario, texto ) {
	var v = String( modelo || '' ).replace( /<\/?includeonly>/g, '' );

	if ( !v.trim() ) {
		return '== [[Special:Contributions/' + usuario + '|' + usuario + ']] ==\n' + texto + ' ' + ASSINATURA;
	}
	return v.replace( /(Nome( ou IP)?|página|Exemplo)/i, atalaia.literal( usuario ) )
		.replace( /Razão/i, atalaia.literal( texto ) );
}

atalaia.reversao = { plano: plano, resumo: resumoReversao };
atalaia.avisos = {
	anterior: anterior,
	maior: maior,
	sugerir: sugerir,
	montar: montar,
	resumo: resumoAviso,
	marca: marca,
	confirmacoes: confirmacoes,
	item: function ( id ) {
		return atalaia.catalogo.avisos.filter( function ( a ) {
			return a.id === id;
		} )[ 0 ] || null;
	}
};
atalaia.pedido = { montar: montarPedido };

/* ================================================================== *
 * Operações (rede)
 * ================================================================== */

/** Níveis de aviso já conhecidos por usuário: { usuario: { nivel, aviso, horario } } */
atalaia.niveis = {};

/** Histórico (50 últimas) e texto atual da discussão do usuário, com cache */
function discussao( usuario, atualizar ) {
	var titulo = atalaia.discussao( usuario ),
		chave = 'disc:' + usuario;

	if ( atualizar ) {
		atalaia.esquecer( chave );
	}
	return atalaia.memo( chave, function () {
		return $.when(
			atalaia.api.get( { action: 'query', titles: titulo, prop: 'revisions', rvprop: 'timestamp|comment|user', rvlimit: 50 } ),
			atalaia.api.get( { action: 'query', titles: titulo, prop: 'revisions', rvprop: 'content', rvslots: 'main' } )
		).then( function ( a, b ) {
			var h = ( a[ 0 ] || a ).query.pages[ 0 ],
				c = ( b[ 0 ] || b ).query.pages[ 0 ],
				disc = {
					titulo: titulo,
					existe: !h.missing,
					revisoes: h.revisions || [],
					texto: c.revisions ? c.revisions[ 0 ].slots.main.content : ''
				};

			atalaia.niveis[ usuario ] = maior( disc.revisoes, disc.texto, Date.now(), cfgAvisos().janela );
			return disc;
		} );
	} );
}

/**
 * Reverte as edições do usuário do item.
 * @param {Object} item
 * @param {string} modo 'vandalismo' | 'normal' | 'bf'
 * @param {string} [motivo] Para 'bf'
 * @return {jQuery.Promise} resolve com o plano
 */
function reverter( item, modo, motivo ) {
	var cfg = atalaia.config.revert;

	return atalaia.api.get( {
		action: 'query',
		titles: item.pagina,
		prop: 'revisions',
		rvprop: 'ids|user|timestamp',
		rvlimit: 50
	} ).then( function ( d ) {
		var revs = ( ( d.query.pages || [] )[ 0 ] || {} ).revisions || [],
			p = plano( revs, item.usuario ),
			rollback = modo === 'vandalismo' && atalaia.can( 'rollback' ),
			tpl = modo === 'bf' ? cfg.agfSummary : modo === 'vandalismo' ? cfg.vandalSummary : cfg.summary,
			resumo;

		if ( !p.ok ) {
			return $.Deferred().reject( 'atalaia-reversao', { error: { info: p.motivo } } ).promise();
		}
		resumo = resumoReversao( tpl, p.boa.user, item.usuario, p.boa.revid, motivo );
		if ( rollback ) {
			return atalaia.post( {
				action: 'rollback',
				title: item.pagina,
				user: item.usuario,
				summary: resumo,
				watchlist: atalaia.config.watchlist
			}, 'rollback' ).then( function () {
				return p;
			} );
		}
		return atalaia.post( {
			action: 'edit',
			title: item.pagina,
			undo: p.ultima.revid,
			undoafter: p.boa.revid,
			summary: resumo,
			nocreate: true,
			watchlist: atalaia.config.watchlist
		} ).then( function () {
			p.patrulhar = cfg.patrol;
			return p;
		} );
	} );
}

/** Marca como patrulhadas as mudanças do item (precisa do direito patrol) */
function patrulhar( item ) {
	var rcids = ( item.rcids || [ item.rcid ] ).filter( Boolean );

	if ( !atalaia.can( 'patrol' ) || !rcids.length ) {
		return $.Deferred().resolve( 0 ).promise();
	}
	return $.when.apply( $, rcids.map( function ( rcid ) {
		return atalaia.api.postWithToken( 'patrol', { action: 'patrol', rcid: rcid } ).then( null, function () {
			return $.Deferred().resolve().promise(); // já patrulhada etc.
		} );
	} ) ).then( function () {
		item.patrulhada = true;
		return rcids.length;
	} );
}

/** Envia avisos à discussão do usuário */
function enviarAviso( usuario, aviso, nivel, pagina, disc ) {
	var texto = montar( aviso, nivel, { pagina: pagina || '' }, { marca: cfgAvisos().marca } );

	return atalaia.post( {
		action: 'edit',
		title: atalaia.discussao( usuario ),
		appendtext: ( disc && disc.existe ? '\n\n' : '' ) + texto,
		summary: resumoAviso( aviso, nivel ),
		watchlist: atalaia.config.watchlist
	} ).then( function ( r ) {
		atalaia.esquecer( 'disc:' + usuario );
		atalaia.niveis[ usuario ] = { nivel: aviso.levels ? nivel : ( atalaia.niveis[ usuario ] || {} ).nivel || 0, aviso: aviso, horario: Date.now() };
		return r;
	} );
}

function notificarVandalismo( usuario, texto ) {
	var pagina = cfgAvisos().vandalismPage;

	return atalaia.api.get( {
		action: 'query',
		titles: pagina + '/Padrão',
		prop: 'revisions',
		rvprop: 'content',
		rvslots: 'main'
	} ).then( function ( d ) {
		var p = d.query.pages[ 0 ],
			modelo = p.revisions ? p.revisions[ 0 ].slots.main.content : '';

		return atalaia.post( {
			action: 'edit',
			title: pagina,
			appendtext: '\n' + montarPedido( modelo, usuario, texto ),
			summary: 'Pedido: vandalismo — [[Special:Contributions/' + usuario + '|' + usuario + ']]',
			watchlist: atalaia.config.watchlist
		} );
	} );
}

function agradecer( item ) {
	return atalaia.post( { action: 'thank', rev: item.revid, source: 'atalaia' } );
}

atalaia.operacoes = {
	discussao: discussao,
	reverter: reverter,
	patrulhar: patrulhar,
	enviarAviso: enviarAviso,
	notificarVandalismo: notificarVandalismo,
	agradecer: agradecer
};

/* ================================================================== *
 * Diálogos
 * ================================================================== */

/** Pergunta um texto (motivo); done( texto ) */
function perguntar( titulo, rotulo, valor, obrigatorio, feito ) {
	var $campo = $( '<input type="text" class="atalaia-campo">' ).val( valor || '' ),
		$dlg;

	function ok() {
		var v = $campo.val().trim();

		if ( obrigatorio && !v ) {
			$campo.addClass( 'ui-state-error' );
			return;
		}
		atalaia.fechar( $dlg );
		feito( v );
	}
	$campo.on( 'keydown', function ( e ) {
		if ( e.key === 'Enter' ) {
			ok();
		}
	} );
	$dlg = atalaia.dialogo( {
		title: titulo,
		width: 480,
		content: $( '<label class="atalaia-linha"></label>' ).append( $( '<span></span>' ).text( rotulo ), $campo ),
		buttons: [
			{ text: atalaia.msg( 'core-ok' ), 'class': 'ui-priority-primary ui-button-blue', click: ok },
			{ text: atalaia.msg( 'core-cancelar' ), click: function () {
				atalaia.fechar( $dlg );
			} }
		]
	} );
	$campo.trigger( 'focus' );
	return $dlg;
}

/** Confirmação simples; sim() se confirmar */
function confirmar( titulo, linhas, rotulo, sim ) {
	var $dlg = atalaia.dialogo( {
		title: titulo,
		width: 460,
		content: $( '<div></div>' ).append( linhas.map( function ( l ) {
			return $( '<p></p>' ).text( l );
		} ) ),
		buttons: [
			{ text: rotulo, 'class': 'ui-priority-primary ui-button-blue', click: function () {
				atalaia.fechar( $dlg );
				sim();
			} },
			{ text: atalaia.msg( 'core-cancelar' ), click: function () {
				atalaia.fechar( $dlg );
			} }
		]
	} );
	return $dlg;
}

/**
 * Diálogo do Avisar do Atalaia: escolhe o aviso e o nível (o sugerido vem marcado).
 * @param {Object} item
 * @param {Object} app
 * @param {string} [pre] id do aviso já escolhido
 */
function dialogoAviso( item, app, pre ) {
	var usuario = item.usuario,
		$aviso = $( '<select class="atalaia-campo"></select>' ),
		$nivel = $( '<select class="atalaia-campo"></select>' ),
		$pagina = $( '<input type="text" class="atalaia-campo">' ).val( item.pagina ),
		$info = $( '<p class="atalaia-dica"></p>' ),
		$dlg, disc = null;

	atalaia.catalogo.avisos.forEach( function ( a ) {
		$( '<option></option>' ).val( a.id ).text( a.label ).attr( 'title', a.title || '' ).appendTo( $aviso );
	} );
	$aviso.val( pre || 'vandalismo' );

	function atualizar() {
		var a = atalaia.avisos.item( $aviso.val() ),
			prev, s;

		$nivel.empty().prop( 'disabled', !a.levels );
		if ( !a.levels ) {
			$info.text( '' );
			return;
		}
		[ 1, 2, 3 ].forEach( function ( n ) {
			$( '<option></option>' ).val( n ).text( atalaia.msg( 'acoes-nivel', n ) ).appendTo( $nivel );
		} );
		if ( !disc ) {
			$info.text( atalaia.msg( 'core-carregando' ) );
			return;
		}
		prev = anterior( a, disc.revisoes, disc.texto, Date.now(), cfgAvisos().janela );
		s = sugerir( prev );
		$nivel.val( s.nivel );
		$info.text( prev ?
			atalaia.msg( 'acoes-ultimo-nivel', a.label, prev.nivel, new Date( prev.horario ).toLocaleDateString() ) +
				( s.notificar ? ' ' + atalaia.msg( 'acoes-sugere-notificar' ) : '' ) :
			atalaia.msg( 'acoes-sem-aviso-anterior', cfgAvisos().janela ) );
	}

	function enviar() {
		var a = atalaia.avisos.item( $aviso.val() ),
			nivel = a.levels ? Number( $nivel.val() ) : null,
			alertas = disc ? confirmacoes( a, disc, Date.now() ) : [];

		function vai() {
			atalaia.fechar( $dlg );
			app.status( item, '', atalaia.msg( 'acoes-avisando', usuario ) );
			enviarAviso( usuario, a, nivel, $pagina.val().trim(), disc ).then( function () {
				app.status( item, 'ok', atalaia.msg( 'acoes-avisado', usuario, a.label ) );
				app.depois( item, 'avisar' );
			}, function ( c, d ) {
				app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
			} );
		}

		if ( alertas.length && cfgAvisos().confirmar ) {
			confirmar( atalaia.msg( 'acoes-confirmar' ), alertas, atalaia.msg( 'acoes-avisar-mesmo-assim' ), vai );
		} else {
			vai();
		}
	}

	$aviso.on( 'change', atualizar );
	$dlg = atalaia.dialogo( {
		title: atalaia.msg( 'acoes-avisar-titulo', usuario ),
		width: 500,
		content: [
			$( '<label class="atalaia-linha"></label>' ).append( $( '<span></span>' ).text( atalaia.msg( 'acoes-aviso' ) ), $aviso ),
			$( '<label class="atalaia-linha"></label>' ).append( $( '<span></span>' ).text( atalaia.msg( 'acoes-nivel-rotulo' ) ), $nivel ),
			$( '<label class="atalaia-linha"></label>' ).append( $( '<span></span>' ).text( atalaia.msg( 'acoes-pagina' ) ), $pagina ),
			$info
		],
		buttons: [
			{ text: atalaia.msg( 'acoes-avisar' ), 'class': 'ui-priority-primary ui-button-blue', click: enviar },
			{ text: atalaia.msg( 'core-cancelar' ), click: function () {
				atalaia.fechar( $dlg );
			} }
		]
	} );
	atualizar();
	discussao( usuario ).then( function ( d ) {
		disc = d;
		atualizar();
	}, function () {
		disc = { existe: false, revisoes: [], texto: '' };
		atualizar();
	} );
	return $dlg;
}

/** Diálogo de notificação de vandalismo */
function dialogoNotificar( item, app ) {
	return perguntar( atalaia.msg( 'acoes-notificar-titulo', item.usuario ), atalaia.msg( 'acoes-notificar-rotulo' ),
		atalaia.msg( 'acoes-notificar-texto', item.pagina ), true, function ( texto ) {
			app.status( item, '', atalaia.msg( 'acoes-notificando' ) );
			notificarVandalismo( item.usuario, texto ).then( function () {
				app.status( item, 'ok', atalaia.msg( 'acoes-notificado', item.usuario ) );
				app.depois( item, 'notificar' );
			}, function ( c, d ) {
				app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
			} );
		} );
}

/**
 * Abre o Avisar: o do Ronda, se ele estiver instalado e a opção ligada; senão, o do Atalaia.
 */
function abrirAviso( item, app, pre ) {
	if ( atalaia.ronda && atalaia.ronda.usarAvisar() ) {
		atalaia.ronda.abrirAvisar( item, pre );
		return;
	}
	dialogoAviso( item, app, pre );
}

/**
 * Aviso automático de vandalismo no nível sugerido. Depois do terceiro, abre a
 * notificação de vandalismo em vez de avisar de novo.
 */
function avisarVandalismo( item, app ) {
	var a = atalaia.avisos.item( 'vandalismo' );

	return discussao( item.usuario, true ).then( function ( disc ) {
		var prev = anterior( a, disc.revisoes, disc.texto, Date.now(), cfgAvisos().janela ),
			s = sugerir( prev );

		if ( s.notificar ) {
			app.status( item, 'aviso', atalaia.msg( 'acoes-ja-tem-nivel-3' ) );
			dialogoNotificar( item, app );
			return;
		}
		if ( confirmacoes( a, disc, Date.now() ).length ) {
			app.status( item, 'aviso', atalaia.msg( 'acoes-aviso-pulado' ) );
			app.depois( item, 'reverter' );
			return;
		}
		return enviarAviso( item.usuario, a, s.nivel, item.pagina, disc ).then( function () {
			app.status( item, 'ok', atalaia.msg( 'acoes-revertido-e-avisado', s.nivel ) );
			app.depois( item, 'reverter' );
		} );
	} ).then( null, function ( c, d ) {
		app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
	} );
}

/** Reverte e, conforme o modo, avisa */
function acaoReverter( modo ) {
	return function ( item, app ) {
		function vai( motivo ) {
			app.status( item, '', atalaia.msg( 'acoes-revertendo' ) );
			reverter( item, modo, motivo ).then( function ( p ) {
				var depois = cfgAvisos().aposVandalismo;

				app.status( item, 'ok', atalaia.msg( 'acoes-revertido', p.contagem ) );
				item.revertido = true;
				if ( p.patrulhar && item.patrulhada === false ) {
					patrulhar( item );
				}
				if ( modo !== 'vandalismo' || depois === 'nunca' ) {
					app.depois( item, 'reverter' );
				} else if ( depois === 'perguntar' || ( atalaia.ronda && atalaia.ronda.usarAvisar() ) ) {
					abrirAviso( item, app, 'vandalismo' );
				} else {
					avisarVandalismo( item, app );
				}
			}, function ( c, d ) {
				app.status( item, 'erro', atalaia.msg( 'acoes-nao-revertido', atalaia.erro( c, d ) ) );
			} );
		}

		if ( modo === 'bf' ) {
			perguntar( atalaia.msg( 'acoes-bf-titulo' ), atalaia.msg( 'acoes-motivo' ), '', false, vai );
		} else {
			vai( '' );
		}
	};
}

/* ================================================================== *
 * Ações da barra
 * ================================================================== */

function deOutro( item ) {
	return !!item && !!item.usuario && item.usuario !== mw.config.get( 'wgUserName' );
}

function abrir( titulo, params ) {
	window.open( mw.util.getUrl( titulo, params ), '_blank', 'noopener' );
}

atalaia.registrarAcao( {
	id: 'reverter-vandalismo',
	label: atalaia.msg( 'acao-reverter-vandalismo' ),
	title: atalaia.msg( 'acao-reverter-vandalismo-dica' ),
	icon: 'vandalismo',
	tipo: 'perigo',
	disponivel: function ( item ) {
		return deOutro( item ) && !item.novo && atalaia.can( 'edit' );
	},
	executar: acaoReverter( 'vandalismo' )
} );

atalaia.registrarAcao( {
	id: 'reverter',
	label: atalaia.msg( 'acao-reverter' ),
	title: atalaia.msg( 'acao-reverter-dica' ),
	icon: 'reverter',
	tipo: 'perigo',
	disponivel: function ( item ) {
		return deOutro( item ) && !item.novo && atalaia.can( 'edit' );
	},
	executar: acaoReverter( 'normal' )
} );

atalaia.registrarAcao( {
	id: 'reverter-bf',
	label: atalaia.msg( 'acao-reverter-bf' ),
	title: atalaia.msg( 'acao-reverter-bf-dica' ),
	icon: 'boafe',
	tipo: 'aviso',
	disponivel: function ( item ) {
		return deOutro( item ) && !item.novo && atalaia.can( 'edit' );
	},
	executar: acaoReverter( 'bf' )
} );

atalaia.registrarAcao( {
	id: 'avisar',
	label: atalaia.msg( 'acao-avisar' ),
	title: atalaia.msg( 'acao-avisar-dica' ),
	icon: 'avisar',
	tipo: 'aviso',
	disponivel: function ( item ) {
		return deOutro( item ) && atalaia.can( 'edit' );
	},
	executar: function ( item, app ) {
		abrirAviso( item, app );
	}
} );

atalaia.registrarAcao( {
	id: 'notificar',
	label: atalaia.msg( 'acao-notificar' ),
	title: atalaia.msg( 'acao-notificar-dica' ),
	icon: 'notificar',
	tipo: 'aviso',
	disponivel: function ( item ) {
		return deOutro( item ) && atalaia.can( 'edit' );
	},
	executar: dialogoNotificar
} );

atalaia.registrarAcao( {
	id: 'patrulhar',
	label: atalaia.msg( 'acao-patrulhar' ),
	title: atalaia.msg( 'acao-patrulhar-dica' ),
	icon: 'patrulhar',
	disponivel: function ( item ) {
		return !!item && atalaia.can( 'patrol' ) && item.patrulhada === false;
	},
	executar: function ( item, app ) {
		patrulhar( item ).then( function () {
			app.status( item, 'ok', atalaia.msg( 'acoes-patrulhada' ) );
			app.depois( item, 'patrulhar' );
		}, function ( c, d ) {
			app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
		} );
	}
} );

atalaia.registrarAcao( {
	id: 'agradecer',
	label: atalaia.msg( 'acao-agradecer' ),
	title: atalaia.msg( 'acao-agradecer-dica' ),
	icon: 'agradecer',
	disponivel: function ( item ) {
		return deOutro( item ) && !item.anonimo;
	},
	executar: function ( item, app ) {
		agradecer( item ).then( function () {
			app.status( item, 'ok', atalaia.msg( 'acoes-agradecido', item.usuario ) );
		}, function ( c, d ) {
			app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
		} );
	}
} );

atalaia.registrarAcao( {
	id: 'ignorar',
	label: atalaia.msg( 'acao-ignorar' ),
	title: atalaia.msg( 'acao-ignorar-dica' ),
	icon: 'ignorar',
	disponivel: deOutro,
	executar: function ( item, app ) {
		app.ignorar( item.usuario );
	}
} );

atalaia.registrarAcao( {
	id: 'anterior',
	label: atalaia.msg( 'acao-anterior' ),
	icon: 'anterior',
	tipo: 'navegar',
	executar: function ( item, app ) {
		app.anterior();
	}
} );

atalaia.registrarAcao( {
	id: 'proxima',
	label: atalaia.msg( 'acao-proxima' ),
	icon: 'proxima',
	tipo: 'navegar',
	executar: function ( item, app ) {
		app.proxima();
	}
} );

atalaia.registrarAcao( {
	id: 'pagina',
	label: atalaia.msg( 'acao-pagina' ),
	icon: 'pagina',
	tipo: 'navegar',
	executar: function ( item ) {
		abrir( item.pagina );
	}
} );

atalaia.registrarAcao( {
	id: 'historico',
	label: atalaia.msg( 'acao-historico' ),
	icon: 'historico',
	tipo: 'navegar',
	executar: function ( item ) {
		abrir( item.pagina, { action: 'history' } );
	}
} );

atalaia.registrarAcao( {
	id: 'contribuicoes',
	label: atalaia.msg( 'acao-contribuicoes' ),
	icon: 'contribuicoes',
	tipo: 'navegar',
	disponivel: function ( item ) {
		return !!item && !!item.usuario;
	},
	executar: function ( item ) {
		abrir( 'Special:Contributions/' + item.usuario );
	}
} );

// Só por atalho (e pelo botão do topo): não entra na barra
atalaia.registrarAcao( {
	id: 'pausar',
	label: atalaia.msg( 'acao-pausar' ),
	icon: 'pausar',
	tipo: 'navegar',
	somenteAtalho: true,
	executar: function ( item, app ) {
		app.pausar();
	}
} );

atalaia.dialogos = { aviso: dialogoAviso, notificar: dialogoNotificar, perguntar: perguntar, confirmar: confirmar };

}( window.atalaia ) );

/* ===== Atalaia-interface.js ===== */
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
		}
	} );
}

App.prototype.iniciar = function () {
	this.construir();
	this.renderBarra();
	this.estado();
	this.ligarTeclado();
	this.consulta.iniciar();
	mw.hook( 'atalaia.app' ).fire( this );
};

App.prototype.destruir = function () {
	this.consulta.parar();
	$( document ).off( '.atalaia' );
	if ( this.$root ) {
		this.$root.remove();
	}
	if ( this.modo === 'tela' ) {
		document.documentElement.classList.remove( 'atalaia-tela-cheia' );
	}
};

/* ---------------- Estrutura ---------------- */

App.prototype.construir = function () {
	var self = this,
		$topo, $botoes, $ordem;

	this.$root = el( 'div', 'atalaia atalaia-modo-' + this.modo ).attr( 'id', this.modo === 'tela' ? 'atalaia' : null );
	$topo = el( 'div', 'atalaia-topo' ).appendTo( this.$root );
	el( 'span', 'atalaia-marca' ).append( atalaia.icone( 'marca' ), document.createTextNode( atalaia.msg( 'core-nome' ) ) )
		.attr( 'title', atalaia.msg( 'core-nome-versao', atalaia.version ) ).appendTo( $topo );
	if ( cfg().dryRun ) {
		el( 'span', 'atalaia-selo', atalaia.msg( 'core-simulacao' ) ).attr( 'title', atalaia.msg( 'core-simulacao-dica' ) ).appendTo( $topo );
	}
	this.$estado = el( 'span', 'atalaia-estado' ).attr( 'aria-live', 'polite' ).appendTo( $topo );
	$botoes = el( 'span', 'atalaia-topo-acoes' ).appendTo( $topo );

	$ordem = $( '<select class="atalaia-ordem"></select>' ).attr( 'title', atalaia.msg( 'interface-ordem' ) )
		.append( $( '<option value="pontuacao"></option>' ).text( atalaia.msg( 'interface-ordem-pontuacao' ) ),
			$( '<option value="tempo"></option>' ).text( atalaia.msg( 'interface-ordem-tempo' ) ) )
		.val( cfg().fila.ordem )
		.on( 'change', function () {
			self.fila.opts.ordem = this.value;
			self.fila.ordenar();
			self.renderLista();
			atalaia.salvarPreferencias( { 'fila.ordem': this.value } );
		} ).appendTo( $botoes );

	this.$pausa = this.botaoTopo( 'pausar', atalaia.msg( 'acao-pausar' ), function () {
		self.pausar();
	} ).appendTo( $botoes );
	this.botaoTopo( 'personalizar', atalaia.msg( 'interface-personalizar' ), function () {
		self.personalizar();
	} ).appendTo( $botoes );
	this.botaoTopo( 'preferencias', atalaia.msg( 'interface-preferencias' ), function () {
		self.preferencias();
	} ).appendTo( $botoes );
	if ( this.modo === 'faixa' ) {
		$( '<a class="atalaia-botao-topo"></a>' ).attr( { href: mw.util.getUrl( atalaia.paginaApp() ), title: atalaia.msg( 'interface-abrir-tela-cheia' ) } )
			.append( atalaia.icone( 'tela' ) ).appendTo( $botoes );
	}

	// Sem login, dá para olhar a fila, mas não para agir
	if ( mw.user.isAnon() ) {
		el( 'div', 'atalaia-login' ).append(
			document.createTextNode( atalaia.msg( 'interface-sem-login' ) + ' ' ),
			$( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:UserLogin', { returnto: atalaia.paginaApp() } ) ).text( atalaia.msg( 'interface-entrar' ) )
		).appendTo( this.$root );
	}

	this.$lista = el( 'ol', 'atalaia-lista' ).attr( { role: 'listbox', 'aria-label': atalaia.msg( 'interface-fila' ) } );
	this.$painel = el( 'div', 'atalaia-painel' );
	this.$vazio = el( 'div', 'atalaia-vazio', atalaia.msg( 'interface-aguardando' ) ).appendTo( this.$painel );
	this.$cab = el( 'div', 'atalaia-cabecalho' ).appendTo( this.$painel );
	this.$barra = el( 'div', 'atalaia-barra' ).attr( { role: 'toolbar', 'aria-label': atalaia.msg( 'interface-barra' ) } ).appendTo( this.$painel );
	this.$ronda = el( 'div', 'atalaia-ronda' ).appendTo( this.$painel );
	this.$status = el( 'div', 'atalaia-status' ).attr( 'aria-live', 'polite' ).appendTo( this.$painel );
	this.$diff = el( 'div', 'atalaia-diff' ).appendTo( this.$painel );
	el( 'div', 'atalaia-corpo' ).append( this.$lista, this.$painel ).appendTo( this.$root );

	this.$cab.hide();

	if ( this.modo === 'tela' ) {
		document.documentElement.classList.add( 'atalaia-tela-cheia' );
		document.title = atalaia.msg( 'core-nome' ) + ' — ' + ( mw.config.get( 'wgSiteName' ) || '' );
		$( '#firstHeading, .mw-first-heading' ).first().text( atalaia.msg( 'interface-titulo' ) );
		( $( '#mw-content-text' ).length ? $( '#mw-content-text' ) : mw.util.$content ).empty().append( this.$root );
	} else {
		this.$alvo.empty().append( this.$root );
	}
};

App.prototype.botaoTopo = function ( icone, rotulo, fn ) {
	return atalaia.pressionavel( $( '<span class="atalaia-botao-topo"></span>' ).attr( { title: rotulo, 'aria-label': rotulo } )
		.append( atalaia.icone( icone ) ), fn );
};

App.prototype.estado = function ( texto, erro ) {
	var n = this.fila.tamanho(),
		pausado = this.consulta.pausada;

	this.$estado.toggleClass( 'atalaia-estado-erro', !!erro ).toggleClass( 'atalaia-estado-pausado', pausado ).text(
		texto || ( pausado ? atalaia.msg( 'interface-pausado', n ) : atalaia.msg( 'interface-ao-vivo', n ) ) );
	this.$pausa.attr( { title: atalaia.msg( pausado ? 'acao-continuar' : 'acao-pausar' ) } )
		.empty().append( atalaia.icone( pausado ? 'continuar' : 'pausar' ) );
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

App.prototype.renderLista = function () {
	var self = this;

	this.$lista.empty();
	this.fila.itens.forEach( function ( it ) {
		var $li = el( 'li', 'atalaia-entrada' ).attr( { role: 'option', title: ( it.motivos || [] ).join( ' · ' ) } ),
			$sub = el( 'span', 'atalaia-entrada-sub' );

		el( 'span', 'atalaia-pontos atalaia-pontos-' + faixaPontos( it.pontos ), String( it.pontos ) ).appendTo( $li );
		if ( it.anonimo || it.temporario ) {
			atalaia.icone( it.anonimo ? 'ip' : 'temporario' ).appendTo( $sub );
		}
		$sub.append( document.createTextNode( it.usuario + ' · ' ),
			el( 'span', it.delta < 0 ? 'atalaia-menos' : 'atalaia-mais', delta( it.delta ) ),
			document.createTextNode( ' · ' + hora( it.horario ) + ( it.contagem > 1 ? ' · ×' + it.contagem : '' ) ) );
		el( 'span', 'atalaia-entrada-texto' ).append(
			el( 'span', 'atalaia-entrada-titulo' ).append( it.novo ? atalaia.icone( 'nova' ) : null, document.createTextNode( it.pagina ) ),
			$sub
		).appendTo( $li );
		atalaia.pressionavel( $li, function () {
			self.abrir( it );
		} ).appendTo( self.$lista );
	} );
	if ( !this.fila.tamanho() ) {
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
	this.mostrar( item );
	this.renderLista();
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
	this.$status.empty().removeAttr( 'class' ).addClass( 'atalaia-status' );
	this.$vazio.toggle( !item );
	this.$cab.toggle( !!item );
	this.$diff.empty();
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
	el( 'p', 'atalaia-carregando', atalaia.msg( 'core-carregando' ) ).appendTo( this.$diff );
	this.diff( item ).then( function ( d ) {
		if ( self.atual === item ) {
			self.renderDiff( d );
		}
	}, function ( c, dados ) {
		if ( self.atual === item ) {
			self.$diff.empty().append( el( 'p', 'atalaia-erro', atalaia.msg( 'interface-erro-diff', atalaia.erro( c, dados ) ) ) );
		}
	} );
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

App.prototype.diff = function ( item ) {
	var chave = 'diff:' + item.oldRevid + '-' + item.revid;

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
			difftype: 'table'
		} ).then( function ( d ) {
			return { corpo: ( d.compare && d.compare.body ) || '' };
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
	$( '<table class="diff diff-type-table diff-editfont-monospace"></table>' ).append(
		'<colgroup><col class="diff-marker"><col class="diff-content"><col class="diff-marker"><col class="diff-content"></colgroup>',
		$( '<tbody></tbody>' ).html( d.corpo )
	).appendTo( this.$diff );
};

App.prototype.renderCabecalho = function ( item ) {
	var info = item.info,
		nivel = atalaia.niveis[ item.usuario ],
		$l1 = el( 'div', 'atalaia-cab-pagina' ),
		$l2 = el( 'div', 'atalaia-cab-usuario' ),
		$l3 = el( 'div', 'atalaia-cab-resumo' ),
		$l4 = el( 'div', 'atalaia-cab-dados' ),
		dados = [];

	$l1.append( link( item.pagina, item.pagina, null, 'atalaia-cab-titulo' ), ' ',
		el( 'span', 'atalaia-cab-links' ).append( '(',
			link( atalaia.msg( 'interface-diff' ), 'Special:Diff/' + ( item.oldRevid ? item.oldRevid + '/' : '' ) + item.revid ), ' · ',
			link( atalaia.msg( 'interface-historico' ), item.pagina, { action: 'history' } ), ')' ) );
	if ( item.novo ) {
		el( 'span', 'atalaia-etiqueta atalaia-etiqueta-nova', atalaia.msg( 'interface-nova' ) ).appendTo( $l1 );
	}

	$l2.append( atalaia.icone( item.anonimo ? 'ip' : item.temporario ? 'temporario' : 'avisar' ),
		link( item.usuario, 'Special:Contributions/' + item.usuario, null, 'atalaia-cab-nome' ), ' ',
		el( 'span', 'atalaia-cab-links' ).append( '(', link( atalaia.msg( 'interface-discussao' ), atalaia.discussao( item.usuario ) ), ')' ) );
	if ( item.anonimo ) {
		el( 'span', 'atalaia-etiqueta', atalaia.msg( 'interface-ip' ) ).appendTo( $l2 );
	} else if ( item.temporario ) {
		el( 'span', 'atalaia-etiqueta', atalaia.msg( 'interface-temporario' ) ).appendTo( $l2 );
	} else if ( info ) {
		el( 'span', 'atalaia-etiqueta', atalaia.msg( 'interface-edicoes', ( info.editcount || 0 ).toLocaleString(), info.editcount || 0 ) ).appendTo( $l2 );
		if ( info.registration ) {
			el( 'span', 'atalaia-etiqueta', atalaia.msg( 'interface-desde', new Date( info.registration ).toLocaleDateString() ) ).appendTo( $l2 );
		}
		( info.groups || [] ).filter( function ( g ) {
			return [ 'sysop', 'eliminator', 'rollbacker', 'autoreviewer', 'bot' ].indexOf( g ) !== -1;
		} ).forEach( function ( g ) {
			el( 'span', 'atalaia-etiqueta atalaia-etiqueta-grupo', g ).appendTo( $l2 );
		} );
	}
	if ( nivel && nivel.nivel ) {
		el( 'span', 'atalaia-etiqueta atalaia-etiqueta-aviso atalaia-nivel-' + nivel.nivel,
			atalaia.msg( 'interface-nivel-aviso', nivel.nivel, nivel.aviso ? nivel.aviso.label : '' ) ).appendTo( $l2 );
	}

	// parsedcomment: HTML gerado e sanitizado pelo MediaWiki (como nas mudanças recentes)
	if ( item.resumoHtml ) {
		$l3.html( item.resumoHtml ).find( 'a' ).attr( { target: '_blank', rel: 'noopener' } );
	} else {
		$l3.append( el( 'i', '', atalaia.msg( 'interface-sem-resumo' ) ) );
	}

	dados.push( el( 'span', item.delta < 0 ? 'atalaia-menos' : 'atalaia-mais', delta( item.delta ) ) );
	if ( item.contagem > 1 ) {
		dados.push( document.createTextNode( atalaia.msg( 'interface-contagem', item.contagem ) ) );
	}
	if ( item.ores.dano !== null ) {
		dados.push( document.createTextNode( atalaia.msg( 'interface-ores', Math.round( item.ores.dano * 100 ),
			item.ores.boaFe === null ? '?' : Math.round( ( 1 - item.ores.boaFe ) * 100 ) ) ) );
	}
	dados.push( el( 'span', 'atalaia-pontos atalaia-pontos-' + faixaPontos( item.pontos || 0 ), String( item.pontos || 0 ) )
		.attr( 'title', ( item.motivos || [] ).join( ' · ' ) || atalaia.msg( 'interface-sem-motivos' ) ) );
	item.etiquetas.forEach( function ( t ) {
		dados.push( el( 'span', 'atalaia-etiqueta atalaia-etiqueta-tag', t ) );
	} );
	dados.forEach( function ( d, i ) {
		$l4.append( i ? ' · ' : '', d );
	} );

	this.$cab.empty().append( $l1, $l2, $l3, $l4 );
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
		itens = modoRonda ?
			[ 'anterior', 'proxima' ].map( function ( id ) {
				return { acao: atalaia.acao( id ), ativo: true };
			} ) :
			itensBarra( this.modo );

	this.$barra.empty().toggleClass( 'atalaia-barra-rotulos', !!cfg().barra.rotulos ).toggleClass( 'atalaia-barra-nav', modoRonda );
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
		$b = $( '<button type="button" class="atalaia-botao"></button>' )
			.addClass( 'atalaia-botao-' + a.id + ( a.tipo ? ' atalaia-tipo-' + a.tipo : '' ) + ( a.origem === 'ronda' ? ' atalaia-de-ronda' : '' ) )
			.attr( {
				title: a.label + ( tecla ? ' (' + nomeTecla( tecla ) + ')' : '' ) + ( a.title ? ' — ' + a.title : '' ),
				'aria-label': a.label
			} )
			.prop( 'disabled', !ok )
			.append( atalaia.icone( a.icon ) )
			.on( 'click', function () {
				self.executar( a );
			} );
		if ( cfg().barra.rotulos ) {
			el( 'span', 'atalaia-botao-rotulo', a.label ).appendTo( $b );
		}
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

/** Depois de uma ação concluída: vai para a próxima, se a opção estiver ligada */
App.prototype.depois = function ( item, acao ) {
	item.tratado = acao;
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

/* ===== Atalaia-ronda.js ===== */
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
 *   do Atalaia no primeiro clique).
 *
 * Do lado do Ronda, a integração usa (desde a versão 0.7.25):
 *   ronda.mountToolbar( $container, ctx ) — monta a barra num contêiner, para um contexto;
 *   ronda.contextFor( { page, ns, oldId, newId, user } ) — contexto de um diff;
 *   ronda.useContext( ctx ) — troca o contexto usado pelos módulos;
 *   ronda.refreshToolbar() — remonta a barra depois de um módulo registrado tarde;
 *   ronda.HOST_PAGES — páginas em que a barra é montada por outra ferramenta.
 * Com um Ronda mais antigo, só a reversão e o Avisar dele são usados.
 */
( function ( atalaia ) {
'use strict';

function R() {
	return window.ronda || null;
}

/** O Ronda está instalado e a integração ligada */
function ativo() {
	return !!R() && !!R().modules && atalaia.config.ronda.usar !== false;
}

/** Dá para montar a barra do Ronda dentro do Atalaia (Ronda 0.7.25 ou mais novo) */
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
	return R().modules.filter( function ( m ) {
		return !m.hidden && m.id !== 'atalaia';
	} ).map( function ( m ) {
		var id = chave( m );

		return {
			id: id,
			label: m.label,
			title: m.title || '',
			icon: ( atalaia.icones || {} )[ id ] ? id : 'ronda',
			tipo: m.admin ? 'perigo' : undefined,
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
				var ctx = contexto( item );

				usarContexto( ctx );
				m.open( ctx );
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
	abrirFaixa: abrirFaixa
};

// O Ronda pode terminar de carregar depois do Atalaia: a barra ganha as ações dele
mw.hook( 'ronda.ready' ).add( function () {
	if ( atalaia.app ) {
		atalaia.app.renderBarra();
	}
} );

}( window.atalaia ) );

window.atalaia.iniciar();
console.log( '[Atalaia] carregado', window.atalaia );
} );
