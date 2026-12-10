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
$( '<style id="atalaia-console-css"></style>' ).text( "/**\n * Atalaia — estilo\n *\n * Segue o Codex, o sistema de design da Wikimedia\n * (https://doc.wikimedia.org/codex/latest/style-guide/overview.html): as cores,\n * fontes, tamanhos, bordas e sombras abaixo são os tokens do Codex\n * (@wikimedia/codex-design-tokens 2.x, tema wikimedia-ui), com os nomes deles nos\n * comentários; os componentes (botões, campos, abas, chips, mensagens, menus e\n * diálogos) seguem as medidas e os estados dos componentes do Codex.\n *\n * As cores ficam em variáveis (--a-*), com o modo claro e o escuro (os valores do\n * modo escuro do Codex); o escuro vale com o modo escuro da wiki ou quando\n * escolhido no botão de tema (atributo data-atalaia-tema em <html>). Os diálogos\n * (jQuery UI) recebem a classe atalaia-dialogo e usam as mesmas variáveis.\n */\n\n/* ------------------------------------------------------------------ *\n * Tokens (Codex)\n * ------------------------------------------------------------------ */\n.atalaia,\n.atalaia-dialogo,\n.atalaia-dialogo-fundo {\n\t/* Fundos */\n\t--a-fundo: #f8f9fa; /* background-color-neutral-subtle */\n\t--a-superficie: #fff; /* background-color-base */\n\t--a-superficie-2: #eaecf0; /* background-color-neutral */\n\t--a-interativo: #f8f9fa; /* background-color-interactive-subtle */\n\t--a-interativo-hover: #eaecf0; /* background-color-interactive-subtle--hover */\n\t--a-interativo-ativo: #dadde3; /* background-color-interactive-subtle--active */\n\t--a-desativado-fundo: #dadde3; /* background-color-disabled */\n\t--a-inverso: #101418; /* background-color-inverted */\n\t--a-fundo-modal: rgba( 255, 255, 255, 0.65 ); /* background-color-backdrop-light */\n\t/* Bordas */\n\t--a-borda: #c8ccd1; /* border-color-subtle */\n\t--a-borda-suave: #dadde3; /* border-color-muted */\n\t--a-borda-forte: #a2a9b1; /* border-color-base */\n\t--a-borda-interativa: #72777d; /* border-color-interactive */\n\t--a-borda-interativa-hover: #27292d; /* border-color-interactive--hover */\n\t--a-borda-interativa-ativa: #202122; /* border-color-interactive--active */\n\t/* Texto */\n\t--a-texto: #202122; /* color-base */\n\t--a-enfatizado: #101418; /* color-emphasized */\n\t--a-neutro: #404244; /* color-neutral */\n\t--a-suave: #54595d; /* color-subtle */\n\t--a-fraco: #72777d; /* color-placeholder */\n\t--a-desativado: #a2a9b1; /* color-disabled */\n\t--a-sobre-inverso: #fff; /* color-inverted */\n\t/* Progressivo (ações principais, ligações, seleção) */\n\t--a-acento: #36c; /* color-progressive, background-color-progressive */\n\t--a-acento-hover: #3056a9; /* color-progressive--hover */\n\t--a-acento-ativo: #233566; /* color-progressive--active */\n\t--a-acento-fundo: #36c; /* background-color-progressive */\n\t--a-acento-fundo-hover: #3056a9; /* background-color-progressive--hover */\n\t--a-acento-fundo-ativo: #233566; /* background-color-progressive--active */\n\t--a-acento-suave: #e8eeff; /* background-color-progressive-subtle */\n\t--a-acento-suave-hover: #d9e2ff; /* background-color-progressive-subtle--hover */\n\t--a-acento-suave-ativo: #b6d4fb; /* background-color-progressive-subtle--active */\n\t--a-sobre-acento: #fff; /* color-inverted-fixed */\n\t--a-visitada: #6a60b0; /* color-visited */\n\t/* Destrutivo e estados */\n\t--a-perigo: #bf3c2c; /* color-destructive, color-error */\n\t--a-perigo-hover: #9f3526; /* color-destructive--hover */\n\t--a-perigo-ativo: #612419; /* color-destructive--active */\n\t--a-perigo-fundo: #bf3c2c; /* background-color-destructive */\n\t--a-perigo-fundo-hover: #9f3526; /* background-color-destructive--hover */\n\t--a-perigo-fundo-ativo: #612419; /* background-color-destructive--active */\n\t--a-perigo-suave: #ffe9e5; /* background-color-destructive-subtle, -error-subtle */\n\t--a-perigo-suave-hover: #ffdad3; /* background-color-destructive-subtle--hover */\n\t--a-perigo-suave-ativo: #ffc8bd; /* background-color-destructive-subtle--active */\n\t--a-perigo-borda: #f54739; /* border-color-error, color-icon-error */\n\t--a-aviso: #886425; /* color-warning */\n\t--a-aviso-suave: #fdf2d5; /* background-color-warning-subtle */\n\t--a-aviso-borda: #ab7f2a; /* border-color-warning, color-icon-warning */\n\t--a-ok: #177860; /* color-success */\n\t--a-ok-suave: #dff2eb; /* background-color-success-subtle */\n\t--a-ok-borda: #099979; /* border-color-success, color-icon-success */\n\t--a-nota-suave: #eaecf0; /* background-color-notice-subtle */\n\t--a-nota-borda: #72777d; /* border-color-notice, color-icon-notice */\n\t/* Diferenças (como nos diffs da wiki) */\n\t--a-mais: #006400; /* color-content-added */\n\t--a-menos: #8b0000; /* color-content-removed */\n\t--a-ins: #e8eeff; /* background-color-progressive-subtle */\n\t--a-ins-forte: #a3d3ff; /* background-color-content-added */\n\t--a-del: #fdf2d5; /* background-color-warning-subtle */\n\t--a-del-forte: #ffe49c; /* background-color-content-removed */\n\t/* Foco, cantos, sombras e movimento */\n\t--a-foco-cor: #36c; /* border-color-progressive--focus */\n\t--a-foco: inset 0 0 0 2px var( --a-foco-cor );\n\t--a-foco-sobre: inset 0 0 0 1px var( --a-foco-cor ), inset 0 0 0 2px #fff; /* box-shadow-color-inverted */\n\t--a-raio: 2px; /* border-radius-base */\n\t--a-raio-p: 2px; /* border-radius-base */\n\t--a-raio-pilula: 9999px; /* border-radius-pill */\n\t--a-sombra: none; /* cartões do Codex não têm sombra */\n\t--a-sombra-media: 0 4px 4px 0 rgba( 0, 0, 0, 0.06 ), 0 0 8px 0 rgba( 0, 0, 0, 0.06 ); /* box-shadow-medium */\n\t--a-sombra-grande: 0 4px 8px 0 rgba( 0, 0, 0, 0.06 ), 0 0 16px 0 rgba( 0, 0, 0, 0.06 ); /* box-shadow-large */\n\t--a-transicao: 100ms ease; /* transition-duration-base, transition-timing-function-system */\n\t/* Tipografia */\n\t--a-fonte: -apple-system, 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Inter', 'Helvetica', 'Arial', sans-serif; /* font-family-system-sans */\n\t--a-mono: 'Menlo', 'Consolas', 'Liberation Mono', 'Fira Code', 'Courier New', monospace; /* font-family-monospace */\n\t--a-fs-xs: 0.75rem; /* font-size-x-small (12px) */\n\t--a-fs-s: 0.875rem; /* font-size-small (14px) */\n\t--a-fs-m: 1rem; /* font-size-medium (16px) */\n\t--a-fs-l: 1.125rem; /* font-size-large (18px) */\n\t--a-fs-xl: 1.25rem; /* font-size-x-large (20px) */\n\t--a-lh-xs: 1.25rem; /* line-height-x-small (20px) */\n\t--a-lh-s: 1.375rem; /* line-height-small (22px) */\n\t--a-lh-m: 1.625rem; /* line-height-medium (26px) */\n\t--a-lh-l: 1.75rem; /* line-height-large (28px) */\n\t--a-lh-xl: 1.875rem; /* line-height-x-large (30px) */\n\tcolor-scheme: light;\n}\n\n/* Modo escuro: os valores do modo escuro (night) do Codex */\nhtml[ data-atalaia-tema='escuro' ] .atalaia,\nhtml[ data-atalaia-tema='escuro' ] .atalaia-dialogo,\nhtml[ data-atalaia-tema='escuro' ] .atalaia-dialogo-fundo {\n\t--a-fundo: #202122;\n\t--a-superficie: #101418;\n\t--a-superficie-2: #27292d;\n\t--a-interativo: #202122;\n\t--a-interativo-hover: #27292d;\n\t--a-interativo-ativo: #404244;\n\t--a-desativado-fundo: #404244;\n\t--a-inverso: #f8f9fa;\n\t--a-fundo-modal: rgba( 0, 0, 0, 0.65 );\n\t--a-borda: #54595d;\n\t--a-borda-suave: #404244;\n\t--a-borda-forte: #72777d;\n\t--a-borda-interativa: #72777d;\n\t--a-borda-interativa-hover: #a2a9b1;\n\t--a-borda-interativa-ativa: #c8ccd1;\n\t--a-texto: #eaecf0;\n\t--a-enfatizado: #f8f9fa;\n\t--a-neutro: #c8ccd1;\n\t--a-suave: #a2a9b1;\n\t--a-fraco: #72777d;\n\t--a-desativado: #54595d;\n\t--a-sobre-inverso: #101418;\n\t--a-acento: #88a3e8;\n\t--a-acento-hover: #a6bbf5;\n\t--a-acento-ativo: #b6d4fb;\n\t--a-acento-suave: #1b223d;\n\t--a-acento-suave-hover: #233566;\n\t--a-acento-suave-ativo: #3056a9;\n\t--a-visitada: #a799cd;\n\t--a-perigo: #fd7865;\n\t--a-perigo-hover: #fea898;\n\t--a-perigo-ativo: #ffc8bd;\n\t--a-perigo-suave: #3c1a13;\n\t--a-perigo-suave-hover: #612419;\n\t--a-perigo-suave-ativo: #9f3526;\n\t--a-aviso: #ca982e;\n\t--a-aviso-suave: #2d2212;\n\t--a-ok: #2cb491;\n\t--a-ok-suave: #132821;\n\t--a-nota-suave: #27292d;\n\t--a-mais: #80cdb3;\n\t--a-menos: #fd7865;\n\t--a-ins: #1b223d;\n\t--a-ins-forte: #3056a9;\n\t--a-del: #2d2212;\n\t--a-del-forte: #735421;\n\t--a-foco-cor: #36c;\n\t--a-foco-sobre: inset 0 0 0 1px var( --a-foco-cor ), inset 0 0 0 2px #000;\n\t--a-sombra-media: 0 4px 4px 0 rgba( 0, 0, 0, 0.87 ), 0 0 8px 0 rgba( 0, 0, 0, 0.87 );\n\t--a-sombra-grande: 0 4px 8px 0 rgba( 0, 0, 0, 0.87 ), 0 0 16px 0 rgba( 0, 0, 0, 0.87 );\n\tcolor-scheme: dark;\n}\n\n/* ------------------------------------------------------------------ *\n * Base\n * ------------------------------------------------------------------ */\n.atalaia {\n\tdisplay: flex;\n\tflex-direction: column;\n\tfont-family: var( --a-fonte );\n\tfont-size: var( --a-fs-s );\n\tline-height: var( --a-lh-s );\n\tcolor: var( --a-texto );\n\tbackground: var( --a-fundo );\n}\n\n.atalaia *,\n.atalaia *::before,\n.atalaia *::after,\n.atalaia-dialogo *,\n.atalaia-dialogo *::before,\n.atalaia-dialogo *::after {\n\t/* Nenhum caractere juntado pela tipografia: \"==\" (nível de seção), \"->\", \"!=\" e\n\t   companhia aparecem como foram digitados, também nas fontes monoespaçadas */\n\tfont-variant-ligatures: none;\n\tfont-feature-settings: 'liga' 0, 'clig' 0, 'dlig' 0, 'calt' 0;\n\tbox-sizing: border-box;\n}\n\n/* Ligações (Codex: color-link e estados; sublinhado só ao passar o mouse) */\n.atalaia a,\n.atalaia-dialogo a {\n\tcolor: var( --a-acento );\n\ttext-decoration: none;\n\tborder-radius: var( --a-raio );\n}\n\n.atalaia a:hover,\n.atalaia-dialogo a:hover {\n\tcolor: var( --a-acento-hover );\n\ttext-decoration: underline;\n}\n\n.atalaia a:active,\n.atalaia-dialogo a:active {\n\tcolor: var( --a-acento-ativo );\n}\n\n.atalaia :where( button, select, input, textarea ),\n.atalaia-dialogo :where( button, select, input, textarea ) {\n\tfont: inherit;\n\tcolor: inherit;\n}\n\n/* Select (Codex Select): fundo interativo, borda interativa, seta do Codex */\n.atalaia select,\n.atalaia-form select {\n\tmin-height: 32px; /* min-size-interactive-pointer */\n\tpadding: 4px 32px 4px 8px;\n\tborder: 1px solid var( --a-borda-interativa );\n\tborder-radius: var( --a-raio );\n\tfont-size: var( --a-fs-s );\n\tline-height: var( --a-lh-s );\n\tcolor: var( --a-texto );\n\tbackground-color: var( --a-interativo );\n\tbackground-image: url( \"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20' fill='%23202122'><path d='m16.707 8.017-6 5.983H9.293l-6-5.983 1.414-1.414L10 11.896l5.293-5.293z'/></svg>\" );\n\tbackground-position: center right 10px;\n\tbackground-repeat: no-repeat;\n\tbackground-size: 12px;\n\t-webkit-appearance: none;\n\tappearance: none;\n\tcursor: pointer;\n\ttransition: background-color var( --a-transicao ), border-color var( --a-transicao ), box-shadow var( --a-transicao );\n}\n\nhtml[ data-atalaia-tema='escuro' ] .atalaia select,\nhtml[ data-atalaia-tema='escuro' ] .atalaia-form select {\n\tbackground-image: url( \"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20' fill='%23eaecf0'><path d='m16.707 8.017-6 5.983H9.293l-6-5.983 1.414-1.414L10 11.896l5.293-5.293z'/></svg>\" );\n}\n\n.atalaia select:hover,\n.atalaia-form select:hover {\n\tborder-color: var( --a-borda-interativa-hover );\n\tbackground-color: var( --a-interativo-hover );\n}\n\n.atalaia select:focus,\n.atalaia-form select:focus {\n\toutline: 1px solid transparent;\n\tborder-color: var( --a-foco-cor );\n\tbox-shadow: inset 0 0 0 1px var( --a-foco-cor );\n\tbackground-color: var( --a-superficie );\n}\n\n/* Foco (Codex): borda progressiva por dentro, sem contorno externo */\n.atalaia :focus-visible,\n.atalaia-dialogo :focus-visible {\n\toutline: 1px solid transparent;\n\tbox-shadow: var( --a-foco );\n}\n\n.atalaia-icone {\n\tdisplay: inline-flex;\n\tflex: 0 0 auto;\n}\n\n.atalaia-icone svg {\n\twidth: 18px;\n\theight: 18px;\n\tfill: currentColor;\n}\n\n.atalaia-suave {\n\tcolor: var( --a-suave );\n}\n\n.atalaia-sep {\n\tmargin: 0 0.35em;\n\tcolor: var( --a-fraco );\n}\n\n.atalaia-espaco {\n\tflex: 1 1 auto;\n}\n\n/* Rótulos (Codex Label): negrito, em caixa de frase, sem caixa alta */\n.atalaia-rotulo {\n\tfont-size: var( --a-fs-s );\n\tfont-weight: 700;\n\tcolor: var( --a-texto );\n}\n\n.atalaia-mais {\n\tcolor: var( --a-ok );\n}\n\n.atalaia-menos {\n\tcolor: var( --a-perigo );\n}\n\n.atalaia-erro {\n\tcolor: var( --a-perigo );\n}\n\n/* Pílulas (Codex InfoChip): forma de pílula, borda e fundo do estado, texto base */\n.atalaia-pilula {\n\tdisplay: inline-flex;\n\talign-items: center;\n\tgap: 4px;\n\tbox-sizing: border-box;\n\tmax-width: 100%;\n\theight: 22px;\n\tpadding: 0 6px;\n\tborder: 1px solid var( --a-nota-borda );\n\tborder-radius: var( --a-raio-pilula );\n\tfont-size: var( --a-fs-xs );\n\tfont-weight: 400;\n\tline-height: var( --a-lh-xs );\n\twhite-space: nowrap;\n\tcolor: var( --a-texto );\n\tbackground: var( --a-nota-suave );\n}\n\n.atalaia-pilula-mais {\n\tborder-color: var( --a-ok-borda );\n\tbackground: var( --a-ok-suave );\n}\n\n.atalaia-pilula-menos,\n.atalaia-pilula-risco-alto {\n\tborder-color: var( --a-perigo-borda );\n\tbackground: var( --a-perigo-suave );\n}\n\n.atalaia-pilula-aviso,\n.atalaia-pilula-risco-medio {\n\tborder-color: var( --a-aviso-borda );\n\tbackground: var( --a-aviso-suave );\n}\n\n.atalaia-pilula-acento {\n\tborder-color: var( --a-acento );\n\tbackground: var( --a-acento-suave );\n}\n\n.atalaia-pilula-etiqueta {\n\tborder-color: var( --a-borda-forte );\n\tfont-family: var( --a-mono );\n\tbackground: transparent;\n}\n\n/* ------------------------------------------------------------------ *\n * Tela inteira (Especial:Página em branco/Atalaia): cobre a página da wiki\n * ------------------------------------------------------------------ */\nhtml.atalaia-tela-cheia,\nhtml.atalaia-tela-cheia body {\n\toverflow: hidden;\n}\n\n.atalaia-modo-tela {\n\tposition: fixed;\n\tinset: 0;\n\tz-index: 900;\n}\n\n/* Diálogos, menus e avisos por cima da tela inteira */\nhtml.atalaia-tela-cheia .ui-widget-overlay {\n\tz-index: 1000 !important;\n}\n\nhtml.atalaia-tela-cheia .ui-dialog {\n\tz-index: 1001 !important;\n}\n\nhtml.atalaia-tela-cheia .ui-autocomplete,\nhtml.atalaia-tela-cheia .ui-tooltip {\n\tz-index: 1002 !important;\n}\n\n/* Faixa (botão Atalaia na barra do Ronda) */\n.atalaia-modo-faixa {\n\theight: 560px;\n\tborder: 1px solid var( --a-borda );\n\tborder-radius: var( --a-raio );\n\toverflow: hidden;\n}\n\n.atalaia-faixa-ronda {\n\tpadding: 0;\n}\n\n/* ------------------------------------------------------------------ *\n * Topo\n * ------------------------------------------------------------------ */\n.atalaia-topo {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\talign-items: center;\n\tgap: 8px 12px;\n\tpadding: 8px 16px;\n\tbackground: var( --a-superficie );\n\tborder-bottom: 1px solid var( --a-borda );\n}\n\n.atalaia-marca {\n\tdisplay: inline-flex;\n\talign-items: center;\n\tgap: 8px;\n\tfont-size: var( --a-fs-m );\n\tfont-weight: 700;\n\tline-height: var( --a-lh-s );\n\tcolor: var( --a-enfatizado );\n}\n\n.atalaia-logo {\n\tdisplay: inline-flex;\n\talign-items: center;\n\tjustify-content: center;\n\twidth: 28px;\n\theight: 28px;\n\tborder-radius: var( --a-raio );\n\tcolor: var( --a-sobre-acento );\n\tbackground: var( --a-acento-fundo );\n}\n\n.atalaia-logo svg {\n\twidth: 20px; /* size-icon-medium */\n\theight: 20px;\n}\n\n.atalaia-vivo {\n\tdisplay: inline-flex;\n\talign-items: center;\n\tgap: 6px;\n\tcolor: var( --a-suave );\n}\n\n.atalaia-vivo::before {\n\tcontent: '';\n\twidth: 8px;\n\theight: 8px;\n\tborder-radius: 50%; /* border-radius-circle */\n\tbackground: var( --a-ok-borda );\n\tbox-shadow: 0 0 0 3px var( --a-ok-suave );\n\tanimation: atalaia-pulso 2s ease-in-out infinite;\n}\n\n.atalaia-vivo-pausado::before {\n\tbackground: var( --a-fraco );\n\tbox-shadow: none;\n\tanimation: none;\n}\n\n.atalaia-vivo-erro {\n\tcolor: var( --a-perigo );\n}\n\n.atalaia-vivo-erro::before {\n\tbackground: var( --a-perigo-borda );\n\tbox-shadow: 0 0 0 3px var( --a-perigo-suave );\n\tanimation: none;\n}\n\n@keyframes atalaia-pulso {\n\t50% {\n\t\tbox-shadow: 0 0 0 5px var( --a-ok-suave );\n\t}\n}\n\n@media ( prefers-reduced-motion: reduce ) {\n\t.atalaia-vivo::before {\n\t\tanimation: none;\n\t}\n}\n\n.atalaia-topo-direita {\n\tdisplay: inline-flex;\n\talign-items: center;\n\tgap: 4px;\n\tmargin-left: auto;\n}\n\n.atalaia-conta {\n\tmargin-right: 8px;\n\tcolor: var( --a-suave );\n}\n\n/* Botão só com ícone, discreto (Codex Button: weight quiet, icon-only) */\n.atalaia-botao-topo,\n.atalaia a.atalaia-botao-topo {\n\tdisplay: inline-flex;\n\talign-items: center;\n\tjustify-content: center;\n\tmin-width: 32px; /* min-size-interactive-pointer */\n\theight: 32px;\n\tborder: 1px solid transparent;\n\tborder-radius: var( --a-raio );\n\tcolor: var( --a-neutro );\n\tcursor: pointer;\n\ttransition: background-color var( --a-transicao ), color var( --a-transicao ), border-color var( --a-transicao ), box-shadow var( --a-transicao );\n}\n\n.atalaia-botao-topo:hover,\n.atalaia a.atalaia-botao-topo:hover {\n\tcolor: var( --a-texto );\n\ttext-decoration: none;\n\tbackground: var( --a-interativo-hover );\n}\n\n.atalaia-botao-topo:active {\n\tbackground: var( --a-interativo-ativo );\n}\n\n.atalaia-botao-topo .atalaia-icone svg {\n\twidth: 20px; /* size-icon-medium */\n\theight: 20px;\n}\n\n/* Botão com texto (Codex Button: weight normal, action default; e primary progressive) */\n.atalaia-botao-texto,\n.atalaia a.atalaia-botao-texto {\n\tdisplay: inline-flex;\n\talign-items: center;\n\tjustify-content: center;\n\tgap: 6px;\n\tmin-height: 32px; /* min-size-interactive-pointer */\n\tpadding: 0 11px; /* spacing-75 menos a borda */\n\tborder: 1px solid var( --a-borda-interativa );\n\tborder-radius: var( --a-raio );\n\tfont-size: var( --a-fs-s );\n\tfont-weight: 700;\n\twhite-space: nowrap;\n\tcolor: var( --a-neutro );\n\tbackground: var( --a-interativo );\n\ttext-decoration: none;\n\tcursor: pointer;\n\ttransition: background-color var( --a-transicao ), color var( --a-transicao ), border-color var( --a-transicao ), box-shadow var( --a-transicao );\n}\n\n.atalaia-botao-texto:hover,\n.atalaia a.atalaia-botao-texto:hover {\n\tcolor: var( --a-neutro );\n\ttext-decoration: none;\n\tborder-color: var( --a-borda-interativa-hover );\n\tbackground: var( --a-interativo-hover );\n}\n\n.atalaia-botao-texto:active,\n.atalaia a.atalaia-botao-texto:active {\n\tborder-color: var( --a-borda-interativa-ativa );\n\tbackground: var( --a-interativo-ativo );\n}\n\n.atalaia-botao-texto:focus-visible {\n\tborder-color: var( --a-foco-cor );\n\tbox-shadow: inset 0 0 0 1px var( --a-foco-cor );\n}\n\n.atalaia a.atalaia-primario,\n.atalaia a.atalaia-primario:hover {\n\tborder-color: transparent;\n\tcolor: var( --a-sobre-acento );\n\tbackground: var( --a-acento-fundo );\n}\n\n.atalaia a.atalaia-primario:hover {\n\tbackground: var( --a-acento-fundo-hover );\n}\n\n.atalaia a.atalaia-primario:active {\n\tbackground: var( --a-acento-fundo-ativo );\n}\n\n.atalaia a.atalaia-primario:focus-visible {\n\tborder-color: var( --a-foco-cor );\n\tbox-shadow: var( --a-foco-sobre );\n}\n\n/* ------------------------------------------------------------------ *\n * Corpo: fila | painel\n * ------------------------------------------------------------------ */\n.atalaia-corpo {\n\tflex: 1 1 auto;\n\tdisplay: grid;\n\tgrid-template-columns: minmax( 240px, 320px ) minmax( 0, 1fr );\n\tgrid-template-rows: minmax( 0, 1fr );\n\tgap: 12px; /* spacing-75 */\n\tmin-height: 0;\n\tpadding: 12px;\n}\n\n/* Cartões (Codex Card): fundo base, borda base, cantos de 2px, sem sombra */\n.atalaia-cartao {\n\tdisplay: flex;\n\tflex-direction: column;\n\tmin-height: 0;\n\tmin-width: 0;\n\tbackground: var( --a-superficie );\n\tborder: 1px solid var( --a-borda-forte );\n\tborder-radius: var( --a-raio );\n\tbox-shadow: var( --a-sombra );\n\toverflow: hidden;\n}\n\n.atalaia-cartao-cab {\n\tdisplay: flex;\n\talign-items: center;\n\tgap: 8px;\n\tpadding: 8px 12px;\n\tborder-bottom: 1px solid var( --a-borda );\n}\n\n.atalaia-contagem {\n\tmin-width: 22px;\n\tpadding: 0 6px;\n\tborder-radius: var( --a-raio-pilula );\n\ttext-align: center;\n\tfont-size: var( --a-fs-xs );\n\tfont-weight: 700;\n\tline-height: var( --a-lh-xs );\n\tcolor: var( --a-suave );\n\tbackground: var( --a-superficie-2 );\n}\n\n.atalaia-ordem {\n\tmargin-left: auto;\n\tmax-width: 60%;\n}\n\n.atalaia-corpo.atalaia-com-blocos {\n\tgrid-template-columns: minmax( 220px, 300px ) minmax( 0, 1fr ) var( --atalaia-blocos-largura, 340px );\n}\n\n.atalaia-sem-blocos .atalaia-corpo.atalaia-com-blocos {\n\tgrid-template-columns: minmax( 220px, 300px ) minmax( 0, 1fr ) 180px;\n}\n\n/* ---------------- Abas das filas (Codex Tabs, quiet) ---------------- */\n.atalaia-abas {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\tgap: 0 4px;\n\tpadding: 0 8px;\n\tbox-shadow: inset 0 -1px 0 0 var( --a-borda );\n\tbackground: var( --a-superficie );\n\tscrollbar-width: thin;\n}\n\n.atalaia-aba {\n\tdisplay: inline-flex;\n\tflex: 0 0 auto;\n\talign-items: center;\n\tgap: 6px;\n\tmax-width: 16rem;\n\tpadding: 5px 8px;\n\tborder: 0;\n\tborder-radius: var( --a-raio ) var( --a-raio ) 0 0;\n\tfont-size: var( --a-fs-s );\n\tfont-weight: 700;\n\tline-height: var( --a-lh-s );\n\tcolor: var( --a-texto );\n\tcursor: pointer;\n\twhite-space: nowrap;\n\tuser-select: none;\n\ttransition: color var( --a-transicao ), box-shadow var( --a-transicao );\n}\n\n.atalaia-aba:hover {\n\tcolor: var( --a-acento-hover );\n\tbox-shadow: inset 0 -2px 0 0 var( --a-acento-hover );\n}\n\n.atalaia-aba:active {\n\tcolor: var( --a-acento-ativo );\n\tbox-shadow: inset 0 -2px 0 0 var( --a-acento-ativo );\n}\n\n.atalaia-aba-ativa,\n.atalaia-aba-ativa:hover {\n\tposition: relative;\n\tcolor: var( --a-acento );\n\tbox-shadow: inset 0 -2px 0 0 var( --a-acento ); /* box-shadow-inset-medium-vertical */\n\tcursor: default;\n}\n\n.atalaia-aba-n {\n\tmin-width: 20px;\n\tpadding: 0 6px;\n\tborder-radius: var( --a-raio-pilula );\n\tfont-size: var( --a-fs-xs );\n\tfont-weight: 400;\n\tline-height: 18px;\n\ttext-align: center;\n\tcolor: var( --a-suave );\n\tbackground: var( --a-superficie-2 );\n}\n\n.atalaia-aba-ativa .atalaia-aba-n {\n\tcolor: var( --a-acento );\n\tbackground: var( --a-acento-suave );\n}\n\n.atalaia-aba-nova {\n\tpadding: 5px 6px;\n\tcolor: var( --a-neutro );\n}\n\n.atalaia-aba-nova svg {\n\twidth: 16px; /* size-icon-small */\n\theight: 16px;\n}\n\n.atalaia-cartao-cab .atalaia-botao-topo {\n\tmin-width: 32px;\n\theight: 32px;\n}\n\n.atalaia-cartao-cab .atalaia-botao-topo svg {\n\twidth: 16px;\n\theight: 16px;\n}\n\n/* ---------------- Fila (como itens do Codex Menu) ---------------- */\n.atalaia-lista {\n\tflex: 1 1 auto;\n\tmargin: 0;\n\tpadding: 4px 0;\n\tlist-style: none;\n\toverflow-y: auto;\n}\n\n.atalaia-entrada {\n\tdisplay: flex;\n\tflex-direction: column;\n\tgap: 0;\n\tmargin: 0;\n\tpadding: 6px 12px 6px 9px;\n\tborder-left: 3px solid var( --a-borda );\n\tcursor: pointer;\n\ttransition: background-color var( --a-transicao );\n}\n\n.atalaia-entrada:hover {\n\tbackground: var( --a-interativo-hover );\n}\n\n.atalaia-entrada:active {\n\tbackground: var( --a-interativo-ativo );\n}\n\n.atalaia-entrada:focus-visible {\n\tbox-shadow: var( --a-foco );\n}\n\n.atalaia-risco-alto {\n\tborder-left-color: var( --a-perigo-borda );\n}\n\n.atalaia-risco-medio {\n\tborder-left-color: var( --a-aviso-borda );\n}\n\n.atalaia-entrada-atual,\n.atalaia-entrada-atual:hover {\n\tbackground: var( --a-acento-suave );\n\tcursor: default;\n}\n\n.atalaia-entrada-atual .atalaia-entrada-pagina {\n\tcolor: var( --a-acento );\n}\n\n.atalaia-entrada-titulo {\n\tdisplay: flex;\n\talign-items: center;\n\tgap: 6px;\n\tmin-width: 0;\n\tfont-weight: 700;\n\tline-height: var( --a-lh-s );\n}\n\n.atalaia-entrada-pagina {\n\toverflow: hidden;\n\ttext-overflow: ellipsis;\n\twhite-space: nowrap;\n}\n\n.atalaia-entrada-titulo .atalaia-pilula {\n\theight: 18px;\n\tpadding: 0 6px;\n\tfont-size: var( --a-fs-xs );\n\tfont-weight: 400;\n\tline-height: 16px;\n}\n\n.atalaia-entrada-sub {\n\tdisplay: flex;\n\tmin-width: 0;\n\tfont-size: var( --a-fs-xs );\n\tline-height: var( --a-lh-xs );\n\tcolor: var( --a-suave );\n\twhite-space: nowrap;\n}\n\n.atalaia-entrada-sub .atalaia-sep {\n\tmargin: 0 0.3em;\n}\n\n.atalaia-entrada-usuario {\n\toverflow: hidden;\n\ttext-overflow: ellipsis;\n}\n\n.atalaia-lista-vazia {\n\tpadding: 16px 12px;\n\tcolor: var( --a-suave );\n\ttext-align: center;\n}\n\n/* ---------------- Painel ---------------- */\n.atalaia-vazio {\n\tdisplay: flex;\n\tflex: 1 1 auto;\n\tflex-direction: column;\n\talign-items: center;\n\tjustify-content: center;\n\tgap: 8px;\n\tpadding: 32px;\n\tcolor: var( --a-suave );\n\ttext-align: center;\n}\n\n.atalaia-vazio-icone svg {\n\twidth: 40px;\n\theight: 40px;\n\tfill: var( --a-fraco );\n\topacity: 0.67; /* opacity-icon-subtle */\n}\n\n.atalaia-cabecalho {\n\tpadding: 12px 16px;\n\tborder-bottom: 1px solid var( --a-borda );\n}\n\n.atalaia-cabecalho > div {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\talign-items: center;\n\tgap: 6px 8px;\n\tmin-width: 0;\n}\n\n.atalaia-cabecalho > div + div {\n\tmargin-top: 4px;\n}\n\n/* Título da edição: o tamanho e o peso dos títulos de cartão/diálogo do Codex */\n.atalaia .atalaia-cab-titulo {\n\tfont-size: var( --a-fs-xl );\n\tfont-weight: 700;\n\tline-height: var( --a-lh-xl );\n\tcolor: var( --a-enfatizado );\n}\n\n.atalaia .atalaia-cab-titulo:hover {\n\tcolor: var( --a-acento-hover );\n}\n\n.atalaia .atalaia-cab-externo {\n\tdisplay: inline-flex;\n\tcolor: var( --a-suave );\n\tmargin-right: 4px;\n}\n\n.atalaia-cab-externo svg {\n\twidth: 16px; /* size-icon-small */\n\theight: 16px;\n}\n\n.atalaia-cab-usuario {\n\tcolor: var( --a-suave );\n}\n\n.atalaia-cab-usuario > .atalaia-icone svg {\n\twidth: 16px;\n\theight: 16px;\n\tfill: var( --a-suave );\n}\n\n.atalaia .atalaia-cab-nome {\n\tfont-weight: 700;\n}\n\n.atalaia .atalaia-ligacao-suave {\n\tfont-size: var( --a-fs-s );\n}\n\n.atalaia-cab-resumo {\n\tcolor: var( --a-suave );\n}\n\n.atalaia-resumo-texto {\n\tfont-style: italic;\n\tmargin-right: 4px;\n}\n\n/* ---------------- Barra de ícones (Codex Button: quiet, icon-only) ---------------- */\n.atalaia-barra {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\talign-items: center;\n\tgap: 4px;\n\tpadding: 8px 12px;\n\tborder-bottom: 1px solid var( --a-borda );\n\tbackground: var( --a-superficie );\n}\n\n.atalaia-barra:empty {\n\tdisplay: none;\n}\n\n.atalaia-barra-sep {\n\twidth: 1px;\n\theight: 20px;\n\tmargin: 0 4px;\n\tbackground: var( --a-borda );\n}\n\n.atalaia-botao {\n\tposition: relative;\n\tdisplay: inline-flex;\n\talign-items: center;\n\tjustify-content: center;\n\tgap: 6px;\n\tmin-width: 32px; /* min-size-interactive-pointer */\n\theight: 32px;\n\tpadding: 0 5px;\n\tborder: 1px solid transparent;\n\tborder-radius: var( --a-raio );\n\tcolor: var( --a-neutro );\n\tbackground: transparent;\n\tcursor: pointer;\n\ttransition: background-color var( --a-transicao ), color var( --a-transicao ), border-color var( --a-transicao ), box-shadow var( --a-transicao );\n}\n\n.atalaia-botao .atalaia-icone svg {\n\twidth: 20px; /* size-icon-medium */\n\theight: 20px;\n}\n\n.atalaia-botao:hover:not( :disabled ) {\n\tcolor: var( --a-texto );\n\tbackground: var( --a-interativo-hover );\n}\n\n.atalaia-botao:active:not( :disabled ) {\n\tbackground: var( --a-interativo-ativo );\n}\n\n.atalaia-botao:focus-visible {\n\tborder-color: var( --a-foco-cor );\n\tbox-shadow: inset 0 0 0 1px var( --a-foco-cor );\n}\n\n.atalaia-botao:disabled {\n\tcolor: var( --a-desativado );\n\topacity: 1;\n\tcursor: default;\n}\n\n/* Destrutivas (Codex: action destructive, quiet) */\n.atalaia-tipo-perigo {\n\tcolor: var( --a-perigo );\n}\n\n.atalaia-tipo-perigo:hover:not( :disabled ) {\n\tcolor: var( --a-perigo-hover );\n\tbackground: var( --a-perigo-suave-hover );\n}\n\n.atalaia-tipo-perigo:active:not( :disabled ) {\n\tcolor: var( --a-perigo-ativo );\n\tbackground: var( --a-perigo-suave-ativo );\n}\n\n/* Avisos ao usuário: a cor de aviso do Codex */\n.atalaia-tipo-aviso {\n\tcolor: var( --a-aviso );\n}\n\n.atalaia-tipo-aviso:hover:not( :disabled ) {\n\tcolor: var( --a-aviso );\n\tbackground: var( --a-aviso-suave );\n}\n\n/* Navegação (Codex: action progressive, quiet) */\n.atalaia-tipo-navegar {\n\tcolor: var( --a-acento );\n}\n\n.atalaia-tipo-navegar:hover:not( :disabled ) {\n\tcolor: var( --a-acento-hover );\n\tbackground: var( --a-acento-suave-hover );\n}\n\n.atalaia-tipo-navegar:active:not( :disabled ) {\n\tcolor: var( --a-acento-ativo );\n\tbackground: var( --a-acento-suave-ativo );\n}\n\n/* Patrulhar, agradecer: a cor de sucesso do Codex */\n.atalaia-tipo-bom {\n\tcolor: var( --a-ok );\n}\n\n.atalaia-tipo-bom:hover:not( :disabled ) {\n\tcolor: var( --a-ok );\n\tbackground: var( --a-ok-suave );\n}\n\n/* Ações com menu (Reverter e avisar…): uma setinha no canto */\n.atalaia-botao-reverter-avisar::before {\n\tcontent: '';\n\tposition: absolute;\n\tright: 2px;\n\tbottom: 3px;\n\tborder: 3px solid transparent;\n\tborder-top-color: currentColor;\n\topacity: 0.67; /* opacity-icon-subtle */\n}\n\n/* Ações vindas do Ronda: um ponto azul no canto */\n.atalaia-de-ronda::after {\n\tcontent: '';\n\tposition: absolute;\n\ttop: 4px;\n\tright: 4px;\n\twidth: 5px;\n\theight: 5px;\n\tborder-radius: 50%;\n\tbackground: var( --a-acento );\n}\n\n.atalaia-botao-rotulo {\n\tfont-size: var( --a-fs-s );\n\tfont-weight: 700;\n}\n\n/* Dica com a tecla (Codex Tooltip: fundo invertido, cantos de 2px, sem sombra) */\n.atalaia-dica-flutuante {\n\tposition: absolute;\n\ttop: calc( 100% + 4px );\n\tleft: 50%;\n\tz-index: 5;\n\tdisplay: none;\n\talign-items: center;\n\tgap: 6px;\n\tmax-width: 16rem;\n\tpadding: 2px 6px;\n\tborder-radius: var( --a-raio );\n\tfont-size: var( --a-fs-s );\n\tfont-weight: 400;\n\tline-height: var( --a-lh-s );\n\twhite-space: nowrap;\n\tcolor: var( --a-sobre-inverso );\n\tbackground: var( --a-inverso );\n\ttransform: translateX( -50% );\n\tpointer-events: none;\n}\n\n.atalaia-botao:hover .atalaia-dica-flutuante,\n.atalaia-botao:focus-visible .atalaia-dica-flutuante {\n\tdisplay: inline-flex;\n}\n\n.atalaia-dica-flutuante kbd,\n.atalaia-form kbd {\n\tpadding: 0 4px;\n\tborder: 1px solid currentColor;\n\tborder-radius: var( --a-raio );\n\tfont: var( --a-fs-xs ) var( --a-mono );\n\topacity: 0.87; /* opacity-icon-base */\n}\n\n/* ---------------- Barra do Ronda dentro do Atalaia ----------------\n * A barra do Ronda aparece como numa página comum, com o skin da wiki: o Atalaia\n * não muda as cores nem os botões dela, só tira a margem e devolve a fonte do skin. */\n.atalaia-ronda:empty {\n\tdisplay: none;\n}\n\n.atalaia-ronda {\n\tpadding: 6px 12px;\n\tborder-bottom: 1px solid var( --a-borda );\n\tfont: initial;\n\tfont-family: sans-serif;\n\tfont-size: 14px;\n\tline-height: 1.6;\n\tcolor: var( --color-base, #202122 );\n\tbackground: var( --background-color-base, #fff );\n}\n\n.atalaia-ronda #ronda-toolbar {\n\tmargin: 0 !important;\n}\n\n/* Modo de ícones: só os painéis do Ronda (Informações, Filas…) aparecem; a barra\n   em si não ocupa espaço */\n.atalaia-ronda-oculta {\n\tpadding: 0;\n\tborder: 0;\n}\n\n.atalaia-ronda-oculta #ronda-toolbar {\n\tdisplay: contents !important;\n}\n\n.atalaia-ronda-oculta #ronda-toolbar > :not( .ronda-userpanel ) {\n\tdisplay: none !important;\n}\n\n.atalaia-ronda-oculta .ronda-userpanel {\n\tmargin: 0;\n\tborder-bottom: 1px solid var( --a-borda );\n}\n\n/* ---------------- Estado da edição (Codex Message) ---------------- */\n.atalaia-status:empty {\n\tdisplay: none;\n}\n\n.atalaia-status {\n\tdisplay: flex;\n\talign-items: flex-start;\n\tgap: 8px;\n\tmargin: 12px 16px 0;\n\tpadding: 8px 12px;\n\tborder: 1px solid var( --a-nota-borda );\n\tborder-radius: var( --a-raio );\n\tcolor: var( --a-texto );\n\tbackground: var( --a-nota-suave );\n}\n\n/* Ícone da mensagem: os ícones do Codex (info, success, alert, error) */\n.atalaia-status::before {\n\tcontent: '';\n\tflex: 0 0 20px;\n\twidth: 20px;\n\theight: var( --a-lh-s );\n\tbackground-color: var( --a-nota-borda );\n\t-webkit-mask: url( \"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'><path d='M10 1a9 9 0 110 18 9 9 0 010-18M8 9v2h1v2H8v2h4v-2h-1V9zm1-4v2h2V5z'/></svg>\" ) center / 20px no-repeat;\n\tmask: url( \"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'><path d='M10 1a9 9 0 110 18 9 9 0 010-18M8 9v2h1v2H8v2h4v-2h-1V9zm1-4v2h2V5z'/></svg>\" ) center / 20px no-repeat;\n}\n\n.atalaia-status-ok {\n\tborder-color: var( --a-ok-borda );\n\tbackground: var( --a-ok-suave );\n}\n\n.atalaia-status-ok::before {\n\tbackground-color: var( --a-ok-borda );\n\t-webkit-mask-image: url( \"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'><path d='M10 1a9 9 0 110 18 9 9 0 010-18M8.823 11.118 6.8 9.6l-1.2 1.6 2.8 2.1 1.381-.175 4.624-5.781-1.561-1.25z'/></svg>\" );\n\tmask-image: url( \"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'><path d='M10 1a9 9 0 110 18 9 9 0 010-18M8.823 11.118 6.8 9.6l-1.2 1.6 2.8 2.1 1.381-.175 4.624-5.781-1.561-1.25z'/></svg>\" );\n}\n\n.atalaia-status-aviso {\n\tborder-color: var( --a-aviso-borda );\n\tbackground: var( --a-aviso-suave );\n}\n\n.atalaia-status-aviso::before {\n\tbackground-color: var( --a-aviso-borda );\n\t-webkit-mask-image: url( \"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'><path d='M19.765 16.059 18 19H2L.235 16.059l8-15h3.53zM9 14v2h2v-2zm0-8v6h2V6z'/></svg>\" );\n\tmask-image: url( \"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'><path d='M19.765 16.059 18 19H2L.235 16.059l8-15h3.53zM9 14v2h2v-2zm0-8v6h2V6z'/></svg>\" );\n}\n\n.atalaia-status-erro {\n\tborder-color: var( --a-perigo-borda );\n\tbackground: var( --a-perigo-suave );\n}\n\n.atalaia-status-erro::before {\n\tbackground-color: var( --a-perigo-borda );\n\t-webkit-mask-image: url( \"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'><path d='M19 6.4v7.199L13.6 19H6.4L1 13.599v-7.2L6.4 1h7.2zM9 14v2h2v-2zm0-9v7h2V5z'/></svg>\" );\n\tmask-image: url( \"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'><path d='M19 6.4v7.199L13.6 19H6.4L1 13.599v-7.2L6.4 1h7.2zM9 14v2h2v-2zm0-9v7h2V5z'/></svg>\" );\n}\n\n/* ---------------- Diff ---------------- */\n.atalaia-diff-cab {\n\tdisplay: flex;\n\talign-items: center;\n\tgap: 8px;\n\tpadding: 12px 16px 8px;\n}\n\n/* Lado a lado / Unificado (Codex ToggleButtonGroup) */\n.atalaia-segmentos {\n\tdisplay: inline-flex;\n\tmargin-left: auto;\n\tpadding: 1px 0 0 1px;\n\tborder-radius: var( --a-raio );\n\toverflow: hidden;\n}\n\n.atalaia-segmentos button {\n\tposition: relative;\n\tz-index: 1;\n\tmin-height: 32px;\n\tmargin: -1px 0 0 -1px;\n\tpadding: 0 11px;\n\tborder: 1px solid var( --a-borda-interativa );\n\tborder-radius: 0;\n\tfont-size: var( --a-fs-s );\n\tfont-weight: 700;\n\tcolor: var( --a-texto );\n\tbackground: var( --a-interativo );\n\tcursor: pointer;\n\ttransition: background-color var( --a-transicao ), color var( --a-transicao ), border-color var( --a-transicao ), box-shadow var( --a-transicao );\n}\n\n.atalaia-segmentos button:first-child {\n\tborder-radius: var( --a-raio ) 0 0 var( --a-raio );\n}\n\n.atalaia-segmentos button:last-child {\n\tborder-radius: 0 var( --a-raio ) var( --a-raio ) 0;\n}\n\n.atalaia-segmentos button:hover {\n\tborder-color: var( --a-borda-interativa-hover );\n\tbackground: var( --a-interativo-hover );\n\tz-index: 2;\n}\n\n.atalaia-segmentos button:active {\n\tbackground: var( --a-interativo-ativo );\n}\n\n.atalaia-segmentos button:focus-visible {\n\tz-index: 3;\n\tborder-color: var( --a-foco-cor );\n\tbox-shadow: inset 0 0 0 1px var( --a-foco-cor );\n}\n\n.atalaia-segmentos button.atalaia-ativo,\n.atalaia-segmentos button.atalaia-ativo:hover {\n\tz-index: 2;\n\tborder-color: transparent;\n\tcolor: var( --a-sobre-acento );\n\tbackground: var( --a-acento-fundo );\n\tcursor: default;\n}\n\n.atalaia-segmentos button.atalaia-ativo:focus-visible {\n\tborder-color: var( --a-foco-cor );\n\tbox-shadow: var( --a-foco-sobre );\n}\n\n.atalaia-diff {\n\tflex: 1 1 auto;\n\tmin-height: 0;\n\tpadding: 0 16px 16px;\n\toverflow: auto;\n}\n\n/* O diff com as cores dos diffs da wiki (tokens content-added/removed do Codex) */\n.atalaia .atalaia-diff table.diff {\n\twidth: 100%;\n\tmargin: 0;\n\tborder: 1px solid var( --a-borda );\n\tborder-radius: var( --a-raio );\n\tborder-collapse: separate;\n\tborder-spacing: 0;\n\ttable-layout: fixed;\n\tfont: var( --a-fs-s ) / 1.5 var( --a-mono );\n\tbackground: var( --a-superficie );\n\toverflow: hidden;\n}\n\n.atalaia .atalaia-diff col.diff-marker {\n\twidth: 1.8em;\n}\n\n.atalaia .atalaia-diff col.diff-content {\n\twidth: calc( 50% - 1.8em );\n}\n\n.atalaia .atalaia-diff table.diff td {\n\tpadding: 1px 8px;\n\tborder: 0;\n\tborder-radius: 0;\n\tvertical-align: top;\n\tword-wrap: break-word;\n\tcolor: var( --a-texto );\n}\n\n.atalaia .atalaia-diff td.diff-marker {\n\tpadding: 1px 0;\n\ttext-align: center;\n\tfont-weight: 700;\n\tcolor: var( --a-suave );\n}\n\n.atalaia .atalaia-diff td.diff-marker[ data-marker ]::before {\n\tcontent: attr( data-marker );\n}\n\n.atalaia .atalaia-diff td.diff-lineno {\n\tpadding: 4px 8px;\n\tfont: 700 var( --a-fs-xs ) / var( --a-lh-xs ) var( --a-fonte );\n\tcolor: var( --a-suave );\n\tbackground: var( --a-fundo );\n\tborder-bottom: 1px solid var( --a-borda-suave );\n}\n\n.atalaia .atalaia-diff td.diff-context {\n\tcolor: var( --a-suave );\n\tbackground: var( --a-superficie );\n}\n\n.atalaia .atalaia-diff td.diff-deletedline,\n.atalaia .atalaia-diff .mw-diff-inline-deleted {\n\tbackground: var( --a-del );\n}\n\n.atalaia .atalaia-diff td.diff-addedline,\n.atalaia .atalaia-diff .mw-diff-inline-added {\n\tbackground: var( --a-ins );\n}\n\n/* A faixa de 4px à esquerda da linha, como no diff da wiki */\n.atalaia .atalaia-diff td.diff-deletedline {\n\tbox-shadow: inset 4px 0 0 0 var( --a-del-forte );\n}\n\n.atalaia .atalaia-diff td.diff-addedline {\n\tbox-shadow: inset 4px 0 0 0 var( --a-ins-forte );\n}\n\n.atalaia .atalaia-diff td.diff-deletedline + td.diff-marker,\n.atalaia .atalaia-diff td.diff-marker:has( + td.diff-deletedline ) {\n\tcolor: var( --a-menos );\n\tbackground: var( --a-superficie );\n}\n\n.atalaia .atalaia-diff td.diff-marker:has( + td.diff-addedline ) {\n\tcolor: var( --a-mais );\n\tbackground: var( --a-superficie );\n}\n\n.atalaia .atalaia-diff del,\n.atalaia .atalaia-diff .diffchange-inline.diffchange,\n.atalaia .atalaia-diff del.diffchange {\n\tborder-radius: var( --a-raio );\n\ttext-decoration: none;\n\tcolor: inherit;\n}\n\n.atalaia .atalaia-diff del,\n.atalaia .atalaia-diff td.diff-deletedline .diffchange {\n\tfont-weight: 700;\n\tbackground: var( --a-del-forte );\n}\n\n.atalaia .atalaia-diff ins,\n.atalaia .atalaia-diff td.diff-addedline .diffchange {\n\tfont-weight: 700;\n\tbackground: var( --a-ins-forte );\n\ttext-decoration: none;\n\tborder-radius: var( --a-raio );\n}\n\n.atalaia .atalaia-diff .mw-diff-movedpara-left,\n.atalaia .atalaia-diff .mw-diff-movedpara-right {\n\tcolor: var( --a-acento );\n}\n\n.atalaia-novo {\n\tmargin: 0;\n\tpadding: 8px 12px;\n\tborder: 1px solid var( --a-borda );\n\tborder-radius: var( --a-raio );\n\tbox-shadow: inset 4px 0 0 0 var( --a-ins-forte );\n\tfont: var( --a-fs-s ) / 1.5 var( --a-mono );\n\twhite-space: pre-wrap;\n\tword-wrap: break-word;\n\tbackground: var( --a-ins );\n}\n\n.atalaia-dica,\n.atalaia-carregando {\n\tcolor: var( --a-suave );\n}\n\n/* ------------------------------------------------------------------ *\n * Rodapé\n * ------------------------------------------------------------------ */\n.atalaia-rodape {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\talign-items: center;\n\tgap: 4px 16px;\n\tpadding: 4px 16px;\n\tfont-size: var( --a-fs-xs );\n\tline-height: var( --a-lh-xs );\n\tcolor: var( --a-suave );\n\tbackground: var( --a-superficie );\n\tborder-top: 1px solid var( --a-borda );\n}\n\n.atalaia-rodape b {\n\tcolor: var( --a-texto );\n}\n\n.atalaia-rodape-revertidas b {\n\tcolor: var( --a-perigo );\n}\n\n.atalaia-rodape-avisos b {\n\tcolor: var( --a-aviso );\n}\n\n.atalaia-rodape-direita {\n\tmargin-left: auto;\n}\n\n/* ------------------------------------------------------------------ *\n * Diálogos (jQuery UI) no formato do Codex Dialog\n * ------------------------------------------------------------------ */\n.ui-dialog.atalaia-dialogo {\n\tpadding: 0;\n\tborder: 1px solid var( --a-borda-forte ) !important; /* border-color-base */\n\tborder-radius: var( --a-raio );\n\tfont-family: var( --a-fonte );\n\tfont-size: var( --a-fs-s );\n\tline-height: var( --a-lh-s );\n\tcolor: var( --a-texto );\n\tbackground: var( --a-superficie ) !important;\n\tbox-shadow: var( --a-sombra-grande ); /* box-shadow-large */\n\toverflow: hidden;\n}\n\n/* Fundo atrás do diálogo (background-color-backdrop-light) */\n.ui-widget-overlay.atalaia-dialogo-fundo {\n\tbackground: var( --a-fundo-modal ) !important;\n\topacity: 1 !important;\n}\n\n.atalaia-dialogo .ui-dialog-titlebar {\n\tposition: relative;\n\tpadding: 16px 64px 8px 24px; /* cabeçalho do Codex Dialog: 16px 24px 8px */\n\tborder: 0 !important;\n\tborder-radius: 0;\n\tcolor: var( --a-texto );\n\tbackground: var( --a-superficie ) !important;\n}\n\n.atalaia-dialogo .ui-dialog-title {\n\tfloat: none;\n\tdisplay: block;\n\twidth: auto;\n\tmargin: 0;\n\tfont-size: var( --a-fs-xl ); /* font-size-x-large */\n\tfont-weight: 700;\n\tline-height: var( --a-lh-xl ); /* line-height-x-large */\n\tcolor: var( --a-enfatizado );\n\twhite-space: normal;\n}\n\n/* Fechar: botão discreto só com ícone, com o ícone \"close\" do Codex */\n.atalaia-dialogo .ui-dialog-titlebar-close {\n\tposition: absolute;\n\ttop: 15px;\n\tright: 16px;\n\twidth: 32px !important;\n\theight: 32px !important;\n\tmargin: 0 !important;\n\tpadding: 0 !important;\n\tborder: 1px solid transparent !important;\n\tborder-radius: var( --a-raio );\n\tbackground: transparent !important;\n\tbox-shadow: none;\n\tcursor: pointer;\n\tfont-size: 0; /* esconde o texto \"Close\" do jQuery UI; fica só o ícone */\n\tcolor: transparent;\n\toverflow: hidden;\n}\n\n.atalaia-dialogo .ui-dialog-titlebar-close:hover {\n\tbackground: var( --a-interativo-hover ) !important;\n}\n\n.atalaia-dialogo .ui-dialog-titlebar-close:active {\n\tbackground: var( --a-interativo-ativo ) !important;\n}\n\n.atalaia-dialogo .ui-dialog-titlebar-close:focus-visible {\n\tborder-color: var( --a-foco-cor ) !important;\n\tbox-shadow: inset 0 0 0 1px var( --a-foco-cor );\n\toutline: 1px solid transparent;\n}\n\n.atalaia-dialogo .ui-dialog-titlebar-close .ui-icon,\n.atalaia-dialogo .ui-dialog-titlebar-close .ui-button-icon {\n\tposition: absolute;\n\ttop: 50%;\n\tleft: 50%;\n\twidth: 20px;\n\theight: 20px;\n\tmargin: -10px 0 0 -10px;\n\ttext-indent: -9999px;\n\toverflow: hidden;\n\tbackground: var( --a-neutro ) !important;\n\t-webkit-mask: url( \"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'><path d='M16.707 4.707 11.414 10l5.293 5.293-1.414 1.414L10 11.414l-5.293 5.293-1.414-1.414L8.586 10 3.293 4.707l1.414-1.414L10 8.586l5.293-5.293z'/></svg>\" ) center / 20px no-repeat;\n\tmask: url( \"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'><path d='M16.707 4.707 11.414 10l5.293 5.293-1.414 1.414L10 11.414l-5.293 5.293-1.414-1.414L8.586 10 3.293 4.707l1.414-1.414L10 8.586l5.293-5.293z'/></svg>\" ) center / 20px no-repeat;\n}\n\n.atalaia-dialogo .ui-dialog-titlebar-close .ui-button-icon-space {\n\tdisplay: none;\n}\n\n.atalaia-dialogo .ui-dialog-content {\n\tpadding: 8px 24px; /* corpo do Codex Dialog */\n\tcolor: var( --a-texto );\n\tbackground: var( --a-superficie );\n}\n\n.atalaia-dialogo .ui-dialog-content > :first-child {\n\tmargin-top: 0;\n}\n\n/* Rodapé: sem borda nem fundo; a ação principal fica à direita (Codex Dialog) */\n.atalaia-dialogo .ui-dialog-buttonpane {\n\tmargin: 0;\n\tpadding: 16px 24px 24px;\n\tborder: 0 !important;\n\tbackground: var( --a-superficie ) !important;\n}\n\n.atalaia-dialogo .ui-dialog-buttonpane .ui-dialog-buttonset {\n\tfloat: none;\n\tdisplay: flex;\n\tflex-direction: row-reverse;\n\tflex-wrap: wrap;\n\tgap: 12px;\n}\n\n/* Botões do diálogo (Codex Button: normal; primary progressive ou destructive) */\n.atalaia-dialogo .ui-dialog-buttonpane button {\n\tmin-height: 32px;\n\tmargin: 0;\n\tpadding: 0 11px;\n\tborder: 1px solid var( --a-borda-interativa ) !important;\n\tborder-radius: var( --a-raio );\n\tfont: 700 var( --a-fs-s ) / var( --a-lh-s ) var( --a-fonte );\n\tcolor: var( --a-neutro ) !important;\n\tbackground: var( --a-interativo ) !important;\n\tbox-shadow: none;\n\ttext-shadow: none;\n\tcursor: pointer;\n\ttransition: background-color var( --a-transicao ), color var( --a-transicao ), border-color var( --a-transicao ), box-shadow var( --a-transicao );\n}\n\n.atalaia-dialogo .ui-dialog-buttonpane button:hover {\n\tborder-color: var( --a-borda-interativa-hover ) !important;\n\tbackground: var( --a-interativo-hover ) !important;\n}\n\n.atalaia-dialogo .ui-dialog-buttonpane button:active {\n\tborder-color: var( --a-borda-interativa-ativa ) !important;\n\tbackground: var( --a-interativo-ativo ) !important;\n}\n\n.atalaia-dialogo .ui-dialog-buttonpane button:focus-visible {\n\tborder-color: var( --a-foco-cor ) !important;\n\tbox-shadow: inset 0 0 0 1px var( --a-foco-cor );\n\toutline: 1px solid transparent;\n}\n\n.atalaia-dialogo .ui-dialog-buttonpane button:disabled {\n\tborder-color: transparent !important;\n\tcolor: var( --a-desativado ) !important;\n\tbackground: var( --a-desativado-fundo ) !important;\n\tcursor: default;\n}\n\n.atalaia-dialogo .ui-dialog-buttonpane button .ui-button-text {\n\tpadding: 0;\n\tline-height: inherit;\n}\n\n.atalaia-dialogo .ui-dialog-buttonpane button.ui-button-blue,\n.atalaia-dialogo .ui-dialog-buttonpane button.ui-priority-primary {\n\tborder-color: transparent !important;\n\tcolor: var( --a-sobre-acento ) !important;\n\tbackground: var( --a-acento-fundo ) !important;\n}\n\n.atalaia-dialogo .ui-dialog-buttonpane button.ui-button-blue:hover,\n.atalaia-dialogo .ui-dialog-buttonpane button.ui-priority-primary:hover {\n\tbackground: var( --a-acento-fundo-hover ) !important;\n}\n\n.atalaia-dialogo .ui-dialog-buttonpane button.ui-button-blue:active,\n.atalaia-dialogo .ui-dialog-buttonpane button.ui-priority-primary:active {\n\tbackground: var( --a-acento-fundo-ativo ) !important;\n}\n\n.atalaia-dialogo .ui-dialog-buttonpane button.ui-button-red {\n\tborder-color: transparent !important;\n\tcolor: var( --a-sobre-acento ) !important;\n\tbackground: var( --a-perigo-fundo ) !important;\n}\n\n.atalaia-dialogo .ui-dialog-buttonpane button.ui-button-red:hover {\n\tbackground: var( --a-perigo-fundo-hover ) !important;\n}\n\n.atalaia-dialogo .ui-dialog-buttonpane button.ui-button-red:active {\n\tbackground: var( --a-perigo-fundo-ativo ) !important;\n}\n\n.atalaia-dialogo .ui-dialog-buttonpane button.ui-priority-primary:focus-visible,\n.atalaia-dialogo .ui-dialog-buttonpane button.ui-button-red:focus-visible {\n\tborder-color: var( --a-foco-cor ) !important;\n\tbox-shadow: var( --a-foco-sobre );\n}\n\n/* Campos (Codex TextInput e TextArea) */\n.atalaia-form input[ type='text' ],\n.atalaia-form input[ type='number' ],\n.atalaia-form input[ type='search' ],\n.atalaia-form input:not( [ type ] ),\n.atalaia-form textarea {\n\tmin-height: 32px; /* min-size-interactive-pointer */\n\tpadding: 4px 8px;\n\tborder: 1px solid var( --a-borda-interativa );\n\tborder-radius: var( --a-raio );\n\tfont: inherit;\n\tfont-weight: 400;\n\tline-height: var( --a-lh-s );\n\tcolor: var( --a-texto );\n\tbackground: var( --a-superficie );\n\tbox-shadow: inset 0 0 0 1px transparent;\n\ttransition: border-color 250ms ease, box-shadow 250ms ease; /* transition-duration-medium */\n}\n\n.atalaia-form textarea {\n\tmin-height: 64px; /* min-height-text-area */\n}\n\n.atalaia-form input:hover,\n.atalaia-form textarea:hover {\n\tborder-color: var( --a-borda-interativa-hover );\n}\n\n.atalaia-form input:focus,\n.atalaia-form textarea:focus {\n\tborder-color: var( --a-foco-cor );\n\tbox-shadow: inset 0 0 0 1px var( --a-foco-cor );\n\toutline: 1px solid transparent;\n}\n\n.atalaia-form input::placeholder,\n.atalaia-form textarea::placeholder {\n\tcolor: var( --a-fraco ); /* color-placeholder */\n\topacity: 1;\n}\n\n.atalaia-form input:disabled,\n.atalaia-form textarea:disabled,\n.atalaia-form select:disabled {\n\tborder-color: var( --a-borda );\n\tcolor: var( --a-desativado );\n\tbackground-color: var( --a-superficie-2 );\n}\n\n.atalaia-form input[ readonly ] {\n\tborder-color: var( --a-borda-forte );\n\tbackground: var( --a-fundo );\n}\n\n/* Caixas de seleção (Codex Checkbox): 20px, borda interativa, marcada em azul */\n.atalaia input[ type='checkbox' ],\n.atalaia-form input[ type='checkbox' ] {\n\tflex: 0 0 auto;\n\twidth: 20px;\n\theight: 20px;\n\tmargin: 1px 0 0;\n\tborder: 1px solid var( --a-borda-interativa );\n\tborder-radius: var( --a-raio );\n\tbackground: var( --a-superficie ) center / 14px no-repeat;\n\t-webkit-appearance: none;\n\tappearance: none;\n\tvertical-align: middle;\n\tcursor: pointer;\n\ttransition: background-color var( --a-transicao ), border-color var( --a-transicao ), box-shadow var( --a-transicao );\n}\n\n.atalaia input[ type='checkbox' ]:hover,\n.atalaia-form input[ type='checkbox' ]:hover {\n\tborder-color: var( --a-borda-interativa-hover );\n\tbackground-color: var( --a-interativo-hover );\n}\n\n.atalaia input[ type='checkbox' ]:focus-visible,\n.atalaia-form input[ type='checkbox' ]:focus-visible {\n\tborder-color: var( --a-foco-cor );\n\tbox-shadow: inset 0 0 0 1px var( --a-foco-cor );\n}\n\n.atalaia input[ type='checkbox' ]:checked,\n.atalaia-form input[ type='checkbox' ]:checked {\n\tborder-color: transparent;\n\tbackground-color: var( --a-acento-fundo );\n\tbackground-image: url( \"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20' fill='%23fff'><path d='M7 14.17 2.83 10l-1.41 1.41L7 17 19 5l-1.41-1.42z'/></svg>\" );\n}\n\n.atalaia input[ type='checkbox' ]:checked:hover,\n.atalaia-form input[ type='checkbox' ]:checked:hover {\n\tbackground-color: var( --a-acento-fundo-hover );\n}\n\n.atalaia input[ type='checkbox' ]:checked:active,\n.atalaia-form input[ type='checkbox' ]:checked:active {\n\tbackground-color: var( --a-acento-fundo-ativo );\n}\n\n.atalaia input[ type='checkbox' ]:checked:focus-visible,\n.atalaia-form input[ type='checkbox' ]:checked:focus-visible {\n\tborder-color: var( --a-foco-cor );\n\tbox-shadow: var( --a-foco-sobre );\n}\n\n.atalaia input[ type='checkbox' ]:disabled,\n.atalaia-form input[ type='checkbox' ]:disabled {\n\tborder-color: var( --a-borda );\n\tbackground-color: var( --a-desativado-fundo );\n\tcursor: default;\n}\n\n/* Campos com rótulo (Codex Field e Label): rótulo em negrito em cima */\n.atalaia-form .atalaia-linha {\n\tdisplay: flex;\n\tflex-direction: column;\n\tgap: 4px;\n\tmargin: 0 0 16px;\n\tfont-weight: 400;\n}\n\n.atalaia-form .atalaia-linha > span:first-child {\n\tfont-weight: 700;\n}\n\n.atalaia-form .atalaia-linha > input[ type='checkbox' ] {\n\talign-self: flex-start;\n}\n\n.atalaia-form .atalaia-check {\n\tdisplay: flex;\n\talign-items: flex-start;\n\tgap: 8px;\n\tmargin: 0 0 12px;\n\tcursor: pointer;\n}\n\n.atalaia-form .atalaia-campo {\n\twidth: 100%;\n}\n\n.atalaia-form .atalaia-numero {\n\twidth: 8em;\n}\n\n/* Seções do formulário: um subtítulo, em caixa de frase */\n.atalaia-form .atalaia-secao {\n\tmargin: 24px 0 8px;\n\tpadding: 0;\n\tborder: 0;\n\tfont: 700 var( --a-fs-m ) / var( --a-lh-s ) var( --a-fonte );\n\tcolor: var( --a-enfatizado );\n}\n\n.atalaia-form .atalaia-secao:first-child {\n\tmargin-top: 0;\n}\n\n.atalaia-form .atalaia-dica {\n\tmargin: 0 0 12px;\n\tcolor: var( --a-suave );\n}\n\n.atalaia-form .ui-state-error {\n\tborder-color: var( --a-perigo-borda ) !important;\n\tbackground: var( --a-perigo-suave ) !important;\n}\n\n/* Tabela de personalização (Codex Table) */\n.atalaia-personalizar {\n\twidth: 100%;\n\tborder-collapse: collapse;\n}\n\n.atalaia-personalizar th {\n\tpadding: 8px;\n\tfont: 700 var( --a-fs-s ) / var( --a-lh-s ) var( --a-fonte );\n\ttext-align: left;\n\tcolor: var( --a-texto );\n\tborder-bottom: 1px solid var( --a-borda-forte );\n}\n\n.atalaia-personalizar td {\n\tpadding: 4px 8px;\n\tborder-bottom: 1px solid var( --a-borda );\n}\n\n.atalaia-personalizar tr:hover td {\n\tbackground: var( --a-fundo );\n}\n\n.atalaia-personalizar td .atalaia-icone svg {\n\twidth: 20px;\n\theight: 20px;\n\tfill: var( --a-neutro );\n}\n\n.atalaia-personalizar .atalaia-pilula {\n\tmargin-left: 6px;\n\theight: 18px;\n\tline-height: 16px;\n\tborder-color: var( --a-acento );\n\tbackground: var( --a-acento-suave );\n}\n\n.atalaia-personalizar .atalaia-tecla {\n\twidth: 5.5em;\n\ttext-align: center;\n\tcursor: pointer;\n}\n\n.atalaia-personalizar .atalaia-mover {\n\twhite-space: nowrap;\n}\n\n.atalaia-personalizar .atalaia-mover span {\n\tdisplay: inline-flex;\n\talign-items: center;\n\tjustify-content: center;\n\twidth: 28px;\n\theight: 28px;\n\tborder-radius: var( --a-raio );\n\tcolor: var( --a-neutro );\n\tcursor: pointer;\n}\n\n.atalaia-personalizar .atalaia-mover span:hover {\n\tbackground: var( --a-interativo-hover );\n}\n\n.atalaia-personalizar .atalaia-mover svg {\n\twidth: 16px;\n\theight: 16px;\n}\n\n/* ------------------------------------------------------------------ *\n * Telas estreitas (celular)\n * ------------------------------------------------------------------ */\n@media ( max-width: 760px ) {\n\t.atalaia-corpo {\n\t\tgrid-template-columns: minmax( 0, 1fr );\n\t\tgrid-template-rows: auto minmax( 0, 1fr );\n\t\tgap: 8px;\n\t\tpadding: 8px;\n\t}\n\n\t.atalaia-fila {\n\t\tmax-height: 30vh;\n\t}\n\n\t.atalaia-conta,\n\t.atalaia-botao-texto > span:not( .atalaia-icone ) {\n\t\tdisplay: none;\n\t}\n\n\t.atalaia-botao {\n\t\tmin-width: 40px;\n\t\theight: 40px;\n\t}\n\n\t.atalaia-modo-faixa {\n\t\theight: 80vh;\n\t}\n}\n\n/* ------------------------------------------------------------------ *\n * Menus (Reverter e avisar, Blocos)\n * ------------------------------------------------------------------ */\n/* Codex Menu: borda base, cantos de 2px, sombra média, itens de ponta a ponta */\n.atalaia-menu {\n\tposition: fixed;\n\tz-index: 950;\n\tdisplay: flex;\n\tflex-direction: column;\n\twidth: 280px;\n\tmax-height: 70vh;\n\tpadding: 4px 0;\n\toverflow-y: auto;\n\tborder: 1px solid var( --a-borda-forte );\n\tborder-radius: var( --a-raio );\n\tfont-size: var( --a-fs-s );\n\tline-height: var( --a-lh-s );\n\tcolor: var( --a-texto );\n\tbackground: var( --a-superficie );\n\tbox-shadow: var( --a-sombra-media ); /* box-shadow-medium */\n}\n\n.atalaia-modo-faixa .atalaia-menu {\n\tposition: fixed;\n}\n\n.atalaia-menu-titulo {\n\tpadding: 8px 12px 4px;\n\tfont-weight: 700;\n\tcolor: var( --a-enfatizado );\n}\n\n/* Grupos do menu (Codex MenuItem groups): título em negrito, em caixa de frase */\n.atalaia-menu-grupo {\n\tmargin-top: 4px;\n\tpadding: 8px 12px 4px;\n\tborder-top: 1px solid var( --a-borda );\n\tfont-size: var( --a-fs-xs );\n\tfont-weight: 700;\n\tline-height: var( --a-lh-xs );\n\tcolor: var( --a-suave );\n}\n\n.atalaia-menu-titulo + .atalaia-menu-grupo,\n.atalaia-menu-grupo:first-child {\n\tmargin-top: 0;\n\tborder-top: 0;\n}\n\n.atalaia-menu-item {\n\tdisplay: flex;\n\talign-items: center;\n\tgap: 8px;\n\twidth: 100%;\n\tpadding: 8px 12px; /* Codex MenuItem */\n\tborder: 0;\n\tborder-radius: 0;\n\ttext-align: left;\n\tcolor: var( --a-texto );\n\tbackground: transparent;\n\tcursor: pointer;\n\ttransition: background-color var( --a-transicao ), color var( --a-transicao );\n}\n\n.atalaia-menu-item:hover,\n.atalaia-menu-item:focus-visible {\n\tbackground: var( --a-interativo-hover );\n}\n\n.atalaia-menu-item:focus-visible {\n\tbox-shadow: var( --a-foco );\n}\n\n.atalaia-menu-item:active {\n\tbackground: var( --a-interativo-ativo );\n}\n\n.atalaia-menu-item .atalaia-icone svg {\n\twidth: 20px;\n\theight: 20px;\n}\n\n.atalaia-menu-item span {\n\tflex: 1 1 auto;\n}\n\n.atalaia-menu-item kbd {\n\tpadding: 0 4px;\n\tborder: 1px solid var( --a-borda-forte );\n\tborder-radius: var( --a-raio );\n\tfont: var( --a-fs-xs ) var( --a-mono );\n\tcolor: var( --a-suave );\n}\n\n.atalaia-menu-rodape {\n\tmargin-top: 4px;\n\tborder-top: 1px solid var( --a-borda );\n\tcolor: var( --a-acento );\n}\n\n.atalaia-menu-rodape:hover {\n\tcolor: var( --a-acento-hover );\n\tbackground: var( --a-acento-suave-hover );\n}\n\n/* ------------------------------------------------------------------ *\n * Blocos (coluna da direita)\n * ------------------------------------------------------------------ */\n.atalaia-blocos {\n\tposition: relative;\n\tdisplay: flex;\n\tflex-direction: column;\n\tgap: 0;\n\tmin-height: 0;\n\tmin-width: 0;\n}\n\n.atalaia-blocos-alca {\n\tposition: absolute;\n\ttop: 0;\n\tbottom: 0;\n\tleft: -9px;\n\twidth: 6px;\n\tborder-radius: var( --a-raio );\n\tcursor: col-resize;\n}\n\n.atalaia-blocos-alca:hover {\n\tbackground: var( --a-acento );\n}\n\n.atalaia-bloco {\n\tdisplay: flex;\n\t/* Peso padrão; arrastar uma divisória grava outro (em px) no style do bloco */\n\tflex: 300 1 0px;\n\tflex-direction: column;\n\tmin-height: 42px;\n\tbackground: var( --a-superficie );\n\tborder: 1px solid var( --a-borda-forte ); /* Codex Card: border-color-base */\n\tborder-radius: var( --a-raio );\n\tbox-shadow: var( --a-sombra );\n\toverflow: hidden;\n}\n\n.atalaia-bloco-recolhido {\n\tflex: 0 0 auto !important;\n\tmin-height: 0;\n}\n\n.atalaia-bloco-recolhido .atalaia-bloco-corpo {\n\tdisplay: none;\n}\n\n.atalaia-bloco-arrastando {\n\topacity: 0.5;\n}\n\n.atalaia-alvo-antes {\n\tbox-shadow: 0 -3px 0 var( --a-acento );\n}\n\n.atalaia-alvo-depois {\n\tbox-shadow: 0 3px 0 var( --a-acento );\n}\n\n.atalaia-bloco-divisoria {\n\tflex: 0 0 12px;\n\tcursor: row-resize;\n\tposition: relative;\n}\n\n.atalaia-bloco-divisoria::after {\n\tcontent: '';\n\tposition: absolute;\n\ttop: 5px;\n\tleft: 40%;\n\tright: 40%;\n\theight: 2px;\n\tborder-radius: var( --a-raio );\n\tbackground: var( --a-borda );\n}\n\n.atalaia-bloco-divisoria:hover::after {\n\tbackground: var( --a-acento );\n}\n\n.atalaia-bloco-cab {\n\tdisplay: flex;\n\talign-items: center;\n\tgap: 4px;\n\tmin-height: 40px; /* min-height-table-header */\n\tpadding: 4px 4px 4px 8px;\n\tborder-bottom: 1px solid var( --a-borda );\n\tcursor: grab;\n\tuser-select: none;\n}\n\n.atalaia-bloco-recolhido .atalaia-bloco-cab {\n\tborder-bottom: 0;\n}\n\n.atalaia-bloco-arrastar svg {\n\twidth: 16px;\n\theight: 16px;\n\tfill: var( --a-suave );\n\topacity: 0.67; /* opacity-icon-subtle */\n}\n\n/* Título do bloco (como o título do Codex Card): negrito, cor base, caixa de frase */\n.atalaia-bloco-titulo {\n\tflex: 1 1 auto;\n\tmin-width: 0;\n\toverflow: hidden;\n\ttext-overflow: ellipsis;\n\twhite-space: nowrap;\n\tfont-size: var( --a-fs-s );\n\tfont-weight: 700;\n\tline-height: var( --a-lh-s );\n\tcolor: var( --a-enfatizado );\n}\n\n/* Botões do cabeçalho (Codex Button: quiet, icon-only) */\n.atalaia-bloco-botao {\n\tdisplay: inline-flex;\n\talign-items: center;\n\tjustify-content: center;\n\twidth: 32px;\n\theight: 32px;\n\tborder-radius: var( --a-raio );\n\tcolor: var( --a-neutro );\n\tcursor: pointer;\n\ttransition: background-color var( --a-transicao ), color var( --a-transicao );\n}\n\n.atalaia-bloco-botao:hover {\n\tcolor: var( --a-texto );\n\tbackground: var( --a-interativo-hover );\n}\n\n.atalaia-bloco-botao:active {\n\tbackground: var( --a-interativo-ativo );\n}\n\n.atalaia-bloco-botao svg {\n\twidth: 16px; /* size-icon-small */\n\theight: 16px;\n}\n\n.atalaia-bloco-corpo {\n\tflex: 1 1 auto;\n\tmin-height: 0;\n\tpadding: 8px 12px 12px;\n\toverflow-y: auto;\n\tfont-size: var( --a-fs-s );\n\tline-height: var( --a-lh-s );\n}\n\n.atalaia-bloco-vazio {\n\tmargin: 0;\n\tpadding: 8px;\n\tcolor: var( --a-suave );\n\ttext-align: center;\n}\n\n.atalaia-bloco-titulo-usuario {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\talign-items: center;\n\tgap: 6px;\n\tmargin-bottom: 4px;\n}\n\n.atalaia-bloco-titulo-usuario svg {\n\twidth: 16px;\n\theight: 16px;\n\tfill: var( --a-suave );\n}\n\n.atalaia .atalaia-bloco-nome {\n\tfont-size: var( --a-fs-m );\n\tfont-weight: 700;\n\tline-height: var( --a-lh-s );\n}\n\n.atalaia-bloco-ligacoes {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\tgap: 0 12px;\n\tmargin-bottom: 8px;\n\tfont-size: var( --a-fs-xs );\n\tline-height: var( --a-lh-xs );\n}\n\n.atalaia-bloco-campo {\n\tdisplay: grid;\n\tgrid-template-columns: 96px minmax( 0, 1fr );\n\tgap: 8px;\n\tpadding: 2px 0;\n\tborder-top: 1px solid var( --a-borda-suave );\n}\n\n.atalaia-bloco-rotulo {\n\tcolor: var( --a-suave );\n}\n\n.atalaia-bloco-valor .atalaia-pilula {\n\tmargin: 0 4px 2px 0;\n}\n\n.atalaia-bloco-barra-pct {\n\tdisplay: flex;\n\talign-items: center;\n\tgap: 8px;\n}\n\n/* Barrinha de proporção (como a Codex ProgressBar inline) */\n.atalaia-bloco-barra {\n\tflex: 0 0 60px;\n\theight: 4px;\n\tborder-radius: var( --a-raio-pilula );\n\tbackground: var( --a-superficie-2 );\n\toverflow: hidden;\n}\n\n.atalaia-bloco-barra span {\n\tdisplay: block;\n\theight: 100%;\n\tbackground: var( --a-aviso-borda );\n}\n\n.atalaia-bloco-barra .atalaia-bloco-barra-alta {\n\tbackground: var( --a-perigo-borda );\n}\n\n.atalaia-bloco-sub {\n\tmargin: 12px 0 4px;\n\tfont-size: var( --a-fs-xs );\n\tfont-weight: 700;\n\tline-height: var( --a-lh-xs );\n\tcolor: var( --a-suave );\n}\n\n.atalaia-bloco-lista {\n\tmargin: 0;\n\tpadding: 0;\n\tlist-style: none;\n}\n\n.atalaia-bloco-lista li {\n\tdisplay: flex;\n\talign-items: center;\n\tgap: 6px;\n\tmargin: 0;\n\tpadding: 3px 0;\n\tmin-width: 0;\n}\n\n.atalaia-bloco-lista li .atalaia-icone svg {\n\twidth: 16px;\n\theight: 16px;\n\tfill: var( --a-suave );\n}\n\n.atalaia-bloco-quando {\n\tflex: 0 0 auto;\n\tmin-width: 38px;\n\tfont-size: var( --a-fs-xs );\n\tfont-variant-numeric: tabular-nums;\n\tcolor: var( --a-suave );\n}\n\n.atalaia-bloco-quem {\n\tflex: 0 1 auto;\n\tmax-width: 45%;\n\toverflow: hidden;\n\ttext-overflow: ellipsis;\n\twhite-space: nowrap;\n}\n\n.atalaia-bloco-resumo {\n\tflex: 1 1 auto;\n\tmin-width: 0;\n\toverflow: hidden;\n\ttext-overflow: ellipsis;\n\twhite-space: nowrap;\n\tcolor: var( --a-suave );\n}\n\n.atalaia-bloco-historico li {\n\tborder-left: 3px solid transparent;\n\tpadding-left: 6px;\n}\n\n.atalaia-bloco-destaque {\n\tborder-left-color: var( --a-acento ) !important;\n\tbackground: var( --a-acento-suave );\n}\n\n.atalaia-bloco-revertida .atalaia-bloco-quem {\n\ttext-decoration: line-through;\n\tcolor: var( --a-suave );\n}\n\n.atalaia-bloco-pontos li {\n\tjustify-content: space-between;\n\tborder-top: 1px solid var( --a-borda-suave );\n}\n\n.atalaia-bloco-pontos li:first-child {\n\tborder-top: 0;\n}\n\n.atalaia-bloco-total {\n\tfont-weight: 700;\n\tborder-top: 1px solid var( --a-borda-forte ) !important;\n}\n\n.atalaia-bloco-sessao .atalaia-bloco-resumo {\n\tcolor: var( --a-texto );\n}\n\n.atalaia-bloco-desfeito .atalaia-bloco-resumo {\n\ttext-decoration: line-through;\n\tcolor: var( --a-suave );\n}\n\n.atalaia .atalaia-bloco-acao {\n\tflex: 0 0 auto;\n\tfont-size: var( --a-fs-xs );\n\tcolor: var( --a-acento );\n\tcursor: pointer;\n}\n\n.atalaia-bloco-acao:hover {\n\tcolor: var( --a-acento-hover );\n\ttext-decoration: underline;\n}\n\n/* Editor de filas */\n.atalaia-editor-fila .atalaia-linha > span:first-child {\n\tfont-weight: 700;\n}\n\n/* Telas médias: os blocos vão para baixo do painel */\n@media ( max-width: 1180px ) {\n\t.atalaia-corpo.atalaia-com-blocos,\n\t.atalaia-sem-blocos .atalaia-corpo.atalaia-com-blocos {\n\t\tgrid-template-columns: minmax( 220px, 280px ) minmax( 0, 1fr );\n\t\tgrid-template-rows: minmax( 0, 1fr ) minmax( 0, 38vh );\n\t}\n\n\t.atalaia-blocos {\n\t\tgrid-column: 1 / -1;\n\t\tflex-direction: row;\n\t\tgap: 8px;\n\t}\n\n\t.atalaia-blocos-alca,\n\t.atalaia-bloco-divisoria {\n\t\tdisplay: none;\n\t}\n\n\t.atalaia-bloco {\n\t\tflex: 1 1 0 !important;\n\t\tmin-width: 220px;\n\t}\n}\n\n@media ( max-width: 760px ) {\n\t.atalaia-corpo.atalaia-com-blocos,\n\t.atalaia-sem-blocos .atalaia-corpo.atalaia-com-blocos {\n\t\tgrid-template-columns: minmax( 0, 1fr );\n\t\tgrid-template-rows: auto minmax( 60vh, auto ) auto;\n\t\toverflow-y: auto;\n\t}\n\n\t.atalaia-blocos {\n\t\tflex-direction: column;\n\t}\n\n\t.atalaia-bloco {\n\t\tflex: 0 0 auto !important;\n\t\tmax-height: 50vh;\n\t}\n}\n\n/* Selo do modo de demonstração */\n.atalaia-pilula-demo {\n\tgap: 4px;\n}\n\n.atalaia-pilula-demo svg {\n\twidth: 16px; /* como o ícone do Codex InfoChip */\n\theight: 16px;\n\tfill: var( --a-acento );\n}\n\n.atalaia-pilula-demo a {\n\tcolor: inherit;\n\ttext-decoration: underline;\n}\n\n/* Bloqueios em outras wikis (bloco Usuário): um por linha, motivo embaixo */\n.atalaia-bloco-global .atalaia-bloco-lista li {\n\tflex-wrap: wrap;\n\tgap: 2px 8px;\n\tpadding: 4px 0;\n\tborder-top: 1px solid var( --a-borda-suave );\n}\n\n.atalaia-bloco-global .atalaia-bloco-lista a {\n\tfont-weight: 700;\n}\n\n.atalaia-bloco-global .atalaia-bloco-resumo {\n\tflex-basis: 100%;\n\twhite-space: normal;\n}\n\n/* ------------------------------------------------------------------ *\n * Ligaduras desligadas também no próprio contêiner e nos diálogos\n * ------------------------------------------------------------------ */\n.atalaia,\n.atalaia-dialogo,\n.atalaia-ronda {\n\tfont-variant-ligatures: none;\n\tfont-feature-settings: 'liga' 0, 'clig' 0, 'dlig' 0, 'calt' 0;\n}\n\n/* ------------------------------------------------------------------ *\n * Diálogos sempre cabem na tela (também com zoom): o conteúdo rola\n * ------------------------------------------------------------------ */\n.ui-dialog.atalaia-dialogo {\n\tmax-width: calc( 100vw - 16px );\n}\n\n.atalaia-dialogo .ui-dialog-content {\n\tmax-height: calc( 100vh - 150px ) !important;\n\toverflow-y: auto !important;\n\toverscroll-behavior: contain;\n}\n\n/* ------------------------------------------------------------------ *\n * Duas colunas de blocos (a Fila é um deles), com o painel no meio\n * ------------------------------------------------------------------ */\n.atalaia-corpo.atalaia-com-colunas {\n\tgrid-template-columns: var( --atalaia-esquerda-largura, 300px ) minmax( 0, 1fr ) var( --atalaia-blocos-largura, 340px );\n}\n\n.atalaia-esquerda-vazia .atalaia-corpo.atalaia-com-colunas {\n\tgrid-template-columns: 0 minmax( 0, 1fr ) var( --atalaia-blocos-largura, 340px );\n}\n\n.atalaia-direita-vazia .atalaia-corpo.atalaia-com-colunas {\n\tgrid-template-columns: var( --atalaia-esquerda-largura, 300px ) minmax( 0, 1fr ) 0;\n}\n\n.atalaia-esquerda-vazia.atalaia-direita-vazia .atalaia-corpo.atalaia-com-colunas {\n\tgrid-template-columns: 0 minmax( 0, 1fr ) 0;\n}\n\n/* Arrastando um bloco: uma coluna vazia vira área para soltar */\n.atalaia-arrastando-bloco.atalaia-esquerda-vazia .atalaia-corpo.atalaia-com-colunas {\n\tgrid-template-columns: 160px minmax( 0, 1fr ) var( --atalaia-blocos-largura, 340px );\n}\n\n.atalaia-arrastando-bloco.atalaia-direita-vazia .atalaia-corpo.atalaia-com-colunas {\n\tgrid-template-columns: var( --atalaia-esquerda-largura, 300px ) minmax( 0, 1fr ) 160px;\n}\n\n.atalaia-coluna {\n\tposition: relative;\n\tdisplay: flex;\n\tflex-direction: column;\n\tmin-height: 0;\n\tmin-width: 0;\n}\n\n.atalaia-coluna-vazia {\n\tdisplay: none;\n\tflex: 1 1 auto;\n\talign-items: center;\n\tjustify-content: center;\n\tpadding: 12px;\n\tborder: 2px dashed var( --a-borda-forte );\n\tborder-radius: var( --a-raio );\n\ttext-align: center;\n\tcolor: var( --a-suave );\n}\n\n.atalaia-arrastando-bloco .atalaia-coluna-vazia {\n\tdisplay: flex;\n}\n\n.atalaia-coluna-alvo .atalaia-coluna-vazia {\n\tborder-color: var( --a-acento );\n\tcolor: var( --a-acento );\n\tbackground: var( --a-acento-suave );\n}\n\n.atalaia-blocos-alca-esquerda {\n\tleft: auto;\n\tright: -9px;\n}\n\n/* O bloco Fila: as abas, o cabeçalho e a lista ocupam o bloco inteiro */\n.atalaia-bloco-fila {\n\tflex: 600 1 0px;\n\tmin-height: 120px;\n}\n\n.atalaia-bloco-fila .atalaia-bloco-corpo {\n\tdisplay: flex;\n\tflex-direction: column;\n\tpadding: 0;\n\toverflow: hidden;\n}\n\n.atalaia-fila {\n\tdisplay: flex;\n\tflex: 1 1 auto;\n\tflex-direction: column;\n\tmin-height: 0;\n}\n\n.atalaia-bloco-lado svg {\n\twidth: 13px;\n\theight: 13px;\n}\n\n@media ( max-width: 1180px ) {\n\t.atalaia-corpo.atalaia-com-colunas,\n\t.atalaia-esquerda-vazia .atalaia-corpo.atalaia-com-colunas,\n\t.atalaia-direita-vazia .atalaia-corpo.atalaia-com-colunas {\n\t\tgrid-template-columns: var( --atalaia-esquerda-largura, 280px ) minmax( 0, 1fr );\n\t\tgrid-template-rows: minmax( 0, 1fr ) minmax( 0, 38vh );\n\t}\n\n\t.atalaia-esquerda-vazia .atalaia-corpo.atalaia-com-colunas {\n\t\tgrid-template-columns: minmax( 0, 1fr );\n\t}\n\n\t.atalaia-direita-vazia .atalaia-corpo.atalaia-com-colunas {\n\t\tgrid-template-rows: minmax( 0, 1fr );\n\t}\n\n\t.atalaia-coluna-direita {\n\t\tgrid-column: 1 / -1;\n\t\tflex-direction: row;\n\t\tgap: 8px;\n\t}\n\n\t.atalaia-coluna-direita > .atalaia-bloco {\n\t\tflex: 1 1 0 !important;\n\t\tmin-width: 220px;\n\t}\n\n\t.atalaia-blocos-alca,\n\t.atalaia-coluna-direita .atalaia-bloco-divisoria {\n\t\tdisplay: none;\n\t}\n}\n\n@media ( max-width: 760px ) {\n\t/* Celular: uma coluna só, que rola; cada parte tem a própria altura (em grade,\n\t   a fila encolhia e ficava por cima da barra de ícones) */\n\t.atalaia-corpo.atalaia-com-colunas,\n\t.atalaia-esquerda-vazia .atalaia-corpo.atalaia-com-colunas,\n\t.atalaia-direita-vazia .atalaia-corpo.atalaia-com-colunas {\n\t\tdisplay: flex;\n\t\tflex-direction: column;\n\t\toverflow-y: auto;\n\t}\n\n\t.atalaia-corpo.atalaia-com-colunas > * {\n\t\tflex: 0 0 auto;\n\t}\n\n\t.atalaia-corpo.atalaia-com-colunas > .atalaia-painel {\n\t\tmin-height: 60vh;\n\t}\n\n\t.atalaia-coluna-vazia,\n\t.atalaia-esquerda-vazia .atalaia-coluna-esquerda,\n\t.atalaia-direita-vazia .atalaia-coluna-direita {\n\t\tdisplay: none;\n\t}\n\n\t.atalaia-coluna-direita {\n\t\tflex-direction: column;\n\t}\n\n\t.atalaia-coluna > .atalaia-bloco {\n\t\tflex: 0 0 auto !important;\n\t\tmax-height: 50vh;\n\t}\n\n\t.atalaia-coluna > .atalaia-bloco-fila {\n\t\theight: 45vh;\n\t\tmax-height: none;\n\t}\n}\n\n/* Edição recém-chegada pela consulta periódica: um destaque breve */\n@keyframes atalaia-chegou {\n\tfrom { background: var( --a-acento-suave ); }\n\tto { background: transparent; }\n}\n\n.atalaia-entrada-chegou {\n\tanimation: atalaia-chegou 6s ease-out;\n}\n\n@media ( prefers-reduced-motion: reduce ) {\n\t.atalaia-entrada-chegou {\n\t\tanimation: none;\n\t\tbox-shadow: inset 0 0 0 1px var( --a-acento );\n\t}\n}\n\n/* Estatísticas de hoje e dos 7 dias, no rodapé */\n.atalaia-rodape-estatisticas {\n\tdisplay: inline-flex;\n\talign-items: center;\n\tgap: 4px;\n\tpadding-left: 16px;\n\tborder-left: 1px solid var( --a-borda );\n\tcursor: default;\n}\n\n.atalaia-rodape .atalaia-rodape-r {\n\tcolor: var( --a-perigo );\n}\n\n.atalaia-rodape .atalaia-rodape-v {\n\tcolor: var( --a-aviso );\n}\n\n.atalaia-rodape-estatisticas .atalaia-sep {\n\tmargin: 0 4px;\n\tcolor: var( --a-borda-forte );\n}\n\n.atalaia-rodape-barras {\n\tdisplay: inline-flex;\n\talign-items: flex-end;\n\tgap: 2px;\n\theight: 14px;\n\tmargin-left: 6px;\n}\n\n.atalaia-rodape-barra {\n\twidth: 4px;\n\tborder-radius: var( --a-raio ) var( --a-raio ) 0 0;\n\tbackground: var( --a-perigo-borda );\n}\n\n@media ( max-width: 760px ) {\n\t.atalaia-rodape-barras {\n\t\tdisplay: none;\n\t}\n}\n\n/* Sugestão de proteção (notificação) */\n.atalaia-sugestao-protecao p {\n\tmargin: 0 0 6px;\n}\n\n/* ------------------------------------------------------------------ *\n * Filtros de edições (Atalaia-filtros.js): cores de destaque, pílulas e diálogo\n * ------------------------------------------------------------------ */\n.atalaia,\n.atalaia-dialogo {\n\t--a-filtro-vermelho: #d73333; /* red600 */\n\t--a-filtro-vermelho-fundo: #ffe9e5; /* red100 */\n\t--a-filtro-laranja: #d46926; /* orange600 */\n\t--a-filtro-laranja-fundo: #ffece0; /* orange100 */\n\t--a-filtro-amarelo: #ab7f2a; /* yellow700 */\n\t--a-filtro-amarelo-fundo: #fdf2d5; /* yellow100 */\n\t--a-filtro-verde: #099979; /* green600 */\n\t--a-filtro-verde-fundo: #dff2eb; /* green100 */\n\t--a-filtro-azul: #36c; /* blue600 */\n\t--a-filtro-azul-fundo: #e8eeff; /* blue100 */\n\t--a-filtro-roxo: #6a60b0; /* purple600 */\n\t--a-filtro-roxo-fundo: #f0eefd; /* purple100 */\n}\n\nhtml[ data-atalaia-tema='escuro' ] .atalaia,\nhtml[ data-atalaia-tema='escuro' ] .atalaia-dialogo {\n\t--a-filtro-vermelho: #fd7865;\n\t--a-filtro-vermelho-fundo: #3f1d17;\n\t--a-filtro-laranja: #f39c5c;\n\t--a-filtro-laranja-fundo: #3d2615;\n\t--a-filtro-amarelo: #e0b14a;\n\t--a-filtro-amarelo-fundo: #3a3016;\n\t--a-filtro-verde: #2cb491;\n\t--a-filtro-verde-fundo: #12352c;\n\t--a-filtro-azul: #6d8af0;\n\t--a-filtro-azul-fundo: #1b2a4d;\n\t--a-filtro-roxo: #a59df0;\n\t--a-filtro-roxo-fundo: #2b2645;\n}\n\n.atalaia-destaque-vermelho { --a-filtro: var( --a-filtro-vermelho ); --a-filtro-fundo: var( --a-filtro-vermelho-fundo ); }\n.atalaia-destaque-laranja { --a-filtro: var( --a-filtro-laranja ); --a-filtro-fundo: var( --a-filtro-laranja-fundo ); }\n.atalaia-destaque-amarelo { --a-filtro: var( --a-filtro-amarelo ); --a-filtro-fundo: var( --a-filtro-amarelo-fundo ); }\n.atalaia-destaque-verde { --a-filtro: var( --a-filtro-verde ); --a-filtro-fundo: var( --a-filtro-verde-fundo ); }\n.atalaia-destaque-azul { --a-filtro: var( --a-filtro-azul ); --a-filtro-fundo: var( --a-filtro-azul-fundo ); }\n.atalaia-destaque-roxo { --a-filtro: var( --a-filtro-roxo ); --a-filtro-fundo: var( --a-filtro-roxo-fundo ); }\n\n/* Entrada da fila destacada: a faixa à esquerda e o fundo na cor do filtro */\n.atalaia-entrada.atalaia-destaque {\n\tborder-left-color: var( --a-filtro );\n\tbackground: var( --a-filtro-fundo );\n}\n\n.atalaia-entrada.atalaia-destaque:hover {\n\tbackground: var( --a-interativo-hover );\n}\n\n.atalaia-entrada-atual.atalaia-destaque,\n.atalaia-entrada-atual.atalaia-destaque:hover {\n\tbackground: var( --a-acento-suave );\n}\n\n.atalaia-entrada-fixar {\n\tdisplay: inline-flex;\n\tcolor: var( --a-suave );\n}\n\n.atalaia-entrada-fixar svg {\n\twidth: 14px;\n\theight: 14px;\n}\n\n.atalaia-pilula-filtro { --a-filtro: var( --a-nota-borda ); --a-filtro-fundo: var( --a-nota-suave ); }\n.atalaia-pilula-filtro-vermelho { --a-filtro: var( --a-filtro-vermelho ); --a-filtro-fundo: var( --a-filtro-vermelho-fundo ); }\n.atalaia-pilula-filtro-laranja { --a-filtro: var( --a-filtro-laranja ); --a-filtro-fundo: var( --a-filtro-laranja-fundo ); }\n.atalaia-pilula-filtro-amarelo { --a-filtro: var( --a-filtro-amarelo ); --a-filtro-fundo: var( --a-filtro-amarelo-fundo ); }\n.atalaia-pilula-filtro-verde { --a-filtro: var( --a-filtro-verde ); --a-filtro-fundo: var( --a-filtro-verde-fundo ); }\n.atalaia-pilula-filtro-azul { --a-filtro: var( --a-filtro-azul ); --a-filtro-fundo: var( --a-filtro-azul-fundo ); }\n.atalaia-pilula-filtro-roxo { --a-filtro: var( --a-filtro-roxo ); --a-filtro-fundo: var( --a-filtro-roxo-fundo ); }\n\n.atalaia-pilula.atalaia-pilula-filtro {\n\toverflow: hidden;\n\tmax-width: 14em;\n\ttext-overflow: ellipsis;\n\tborder-color: var( --a-filtro );\n\tbackground: var( --a-filtro-fundo );\n}\n\n/* Diálogo Filtros */\n.atalaia-filtros-lista {\n\tmargin: 0 0 8px;\n\tpadding: 0;\n\tlist-style: none;\n}\n\n.atalaia-filtro {\n\tmargin: 0;\n\tpadding: 8px 0;\n\tborder-bottom: 1px solid var( --a-borda-suave );\n}\n\n.atalaia-filtro-cab {\n\tdisplay: flex;\n\talign-items: flex-start;\n\tgap: 8px;\n}\n\n.atalaia-filtro-cab > input[ type='checkbox' ] {\n\tmargin-top: 4px;\n}\n\n.atalaia-filtro-info {\n\tdisplay: flex;\n\tflex: 1 1 auto;\n\tflex-wrap: wrap;\n\talign-items: center;\n\tgap: 6px;\n\tmin-width: 0;\n\tpadding-top: 2px;\n}\n\n.atalaia-filtro-cab .atalaia-pilula svg {\n\twidth: 14px;\n\theight: 14px;\n}\n\n.atalaia-filtro-nome {\n\tmargin-right: 4px;\n}\n\n.atalaia-filtro-acertos {\n\tfont-size: var( --a-fs-xs );\n}\n\n.atalaia-filtro-botoes {\n\tdisplay: inline-flex;\n\tflex: 0 0 auto;\n\tgap: 2px;\n}\n\n.atalaia-filtro-condicoes {\n\tmargin: 2px 0 0 26px;\n\toverflow-wrap: anywhere;\n\tfont-family: var( --a-mono );\n\tfont-size: var( --a-fs-xs );\n\tline-height: var( --a-lh-xs );\n}\n\n.atalaia-filtro-com-erro .atalaia-filtro-nome {\n\tcolor: var( --a-perigo );\n}\n\n.atalaia-filtro .atalaia-erro {\n\tmargin: 2px 0 0 26px;\n\tfont-size: var( --a-fs-xs );\n}\n\n.atalaia-filtros-botoes,\n.atalaia-filtro-som,\n.atalaia-filtro-teste {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\talign-items: center;\n\tgap: 8px;\n}\n\n.atalaia-filtro-teste {\n\tmargin-top: 16px;\n}\n\n.atalaia-filtro-casou {\n\tfont-weight: 700;\n\tcolor: var( --a-ok );\n}\n\n.atalaia-filtros-fonte a {\n\toverflow-wrap: anywhere;\n\tfont-weight: 400;\n}\n\n.atalaia-form .atalaia-regex,\n.atalaia-filtros-texto {\n\tfont-family: var( --a-mono );\n\tfont-size: var( --a-fs-s );\n\ttab-size: 4;\n}\n\n.atalaia-filtro-som .atalaia-campo {\n\twidth: auto;\n\tflex: 1 1 12em;\n}\n\n.atalaia-filtro-erros {\n\tmargin: 0 0 12px;\n}\n" ).appendTo( 'head' );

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
	'acoes-confirmar-reversao-titulo': 'Reverter uma conta de confiança?',
	'acoes-confirmar-reversao': '$1 é $2. Reverter mesmo assim?',
	'acoes-confirmar-reverter': 'Reverter',
	'grupo-autoreviewer': 'autorrevisor(a)',
	'grupo-rollbacker': 'reversor(a)',
	'grupo-sysop': 'administrador(a)',
	'grupo-eliminator': 'eliminador(a)',
	'grupo-bureaucrat': 'burocrata',
	'grupo-extendedconfirmed': 'autoconfirmado(a) estendido(a)',
	'grupo-ou': ' e ',
	'protecao-sugerida': '$1 teve $2 reversões nas últimas $3 horas e não está protegida.',
	'protecao-pedir': 'Pedir proteção',
	'protecao-proteger': 'Proteger',
	'blocos-reversoes-recentes': 'Reversões',
	'blocos-reversoes-em': 'em $1 h',
	'interface-hoje': 'hoje',
	'interface-semana': '7 dias',
	'interface-estatisticas-dica': 'Revertidas por dia, nos últimos 7 dias (guardado neste navegador)',
	'interface-estatisticas-dia': '$1: $2 revertidas, $3 avisos, $4 analisadas',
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
	'fila-motivo-nova': 'página nova',
	'fila-motivo-travada': 'conta travada globalmente',
	'fila-motivo-bloqueio-global': 'bloqueio global',
	'fila-motivo-outras-wikis': 'bloqueado em {{PLURAL:$1|outra wiki|$1 outras wikis}}',
	'fila-motivo-bloqueado': 'bloqueado agora',
	'fila-motivo-bloqueio-anterior': 'bloqueado há $1 {{PLURAL:$1|dia|dias}}',
	'fila-motivo-grupo': 'conta de confiança ($1)',
	'fila-motivo-bloqueio-anterior-hoje': 'bloqueado hoje (já encerrado)',
	'fila-motivo-revertidas': '$1% das últimas edições revertidas',
	'fila-motivo-filtros': '$1 {{PLURAL:$1|registro|registros}} no filtro de abusos (30 dias)',

	/* ---------------- Ações (barra) ---------------- */
	'acao-reverter-vandalismo': 'Reverter vandalismo e avisar',
	'acao-reverter-vandalismo-dica': 'Reverte (com a reversão rápida, se você tiver o direito) e avisa o usuário no nível seguinte',
	'acao-reverter-avisar': 'Reverter e avisar…',
	'acao-reverter-avisar-dica': 'Escolha o aviso (lista de WP:AU): reverte e avisa no nível seguinte',
	'acao-bloquear': 'Bloquear',
	'acao-bloquear-dica': 'Bloqueia o usuário (com o direito), ou abre o Bloquear do Ronda',
	'acao-aprovar': 'Boa edição',
	'acao-aprovar-dica': 'Marca como patrulhada, agradece e vai para a próxima',
	'acao-boas-vindas': 'Dar boas-vindas',
	'acao-boas-vindas-dica': 'Deixa {{subst:bv}} na discussão do usuário, se ela ainda não existe',
	'acao-eliminar-rapida': 'Propor eliminação rápida',
	'acao-eliminar-rapida-dica': 'Marca a página com {{ER}}, com as regras que valem para o domínio dela, e avisa o criador',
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
	'acoes-revertido-e-avisado-unico': 'Revertido e avisado ($1).',
	'acoes-nivel-unico': '(nível único)',
	'acoes-menu-titulo': 'Reverter e avisar',
	'acoes-aprovando': 'Marcando como boa edição…',
	'acoes-aprovada': 'Boa edição: patrulhada e agradecida.',
	'acoes-ja-tem-discussao': 'A discussão do usuário já existe: as boas-vindas não foram deixadas.',
	'acoes-boas-vindas-dadas': 'Boas-vindas deixadas para $1.',
	'acoes-sugestao-bloqueio-titulo': '$1 já recebeu o último aviso',
	'acoes-sugestao-bloqueio': 'Este usuário já recebeu o aviso de nível 3 nos últimos dias. Pela política de bloqueio, o próximo passo é o bloqueio, e não outro aviso.',
	'acoes-sugestao-pode': 'Você pode bloquear agora ou pedir o bloqueio em WP:Pedidos/Notificações de vandalismo.',
	'acoes-sugestao-nao-pode': 'Peça o bloqueio em WP:Pedidos/Notificações de vandalismo.',
	'acoes-bloquear': 'Bloquear',
	'acoes-bloquear-titulo': 'Bloquear $1',
	'acoes-bloqueio-reversor': 'Como reversor, você pode bloquear só IPs e contas não confirmadas, por até 24 horas, por vandalismo.',
	'acoes-bloqueio-limite': 'Reversores não podem bloquear contas confirmadas: faça o pedido.',
	'acoes-duracao': 'Duração',
	'acoes-motivo-bloqueio': 'Motivo',
	'acoes-impedir-contas': ' Impedir a criação de contas',
	'acoes-autobloqueio': ' Bloquear também o último IP usado (autobloqueio)',
	'acoes-notificar-bloqueio': ' Notificar o usuário na discussão',
	'acoes-bloqueando': 'Bloqueando $1…',
	'acoes-bloqueado': '$1 bloqueado ($2).',
	'acoes-notificacao-bloqueio': 'notificação de bloqueio',
	'acoes-resumo-desfazer': 'Desfeita uma edição feita pelo Atalaia',
	'acoes-er-titulo': 'Propor a eliminação rápida de "$1"',
	'acoes-er-regra': 'Regra (só as que valem para esta página)',
	'acoes-er-obs': 'Observação (opcional)',
	'acoes-er-obs-dica': 'Ex.: cópia de site; duplica [[Outro artigo]]',
	'acoes-er-aviso-criador': 'Aviso ao criador',
	'acoes-er-aviso-padrao': 'Aviso-ER',
	'acoes-er-aviso-novato': 'Aviso-ER-novato (para novatos)',
	'acoes-er-sem-aviso': 'Não avisar',
	'acoes-er-regra-sem-aviso': 'Na regra $1 (técnica) o criador não é avisado.',
	'acoes-er-vda': 'Detectar VDA',
	'acoes-er-vda-dica': '(compara o texto com a web no copyvios.toolforge.org)',
	'acoes-er-propor': 'Propor',
	'acoes-er-propondo': 'Propondo a eliminação rápida ($1)…',
	'acoes-er-proposta': 'Eliminação rápida proposta ($1).',
	'acoes-er-proposta-avisado': 'Eliminação rápida proposta ($1); $2 foi avisado.',
	'acoes-er-sem-regras': 'Nenhuma regra de eliminação rápida vale para esta página.',
	'acoes-er-ja-marcada': 'a página já tem uma marca de eliminação',
	'acoes-er-nao-existe': 'a página não existe mais',
	'acoes-er-aviso': 'eliminação rápida ($1)',

	/* ---------------- Tela ---------------- */
	'interface-titulo': 'Atalaia — mudanças recentes',
	'interface-fila': 'Fila de edições',
	'interface-fila-titulo': 'Fila',
	'interface-barra': 'Ações',
	'interface-ordem': 'Ordem da fila',
	'interface-ordem-pontuacao': 'Mais suspeitas primeiro',
	'interface-ordem-tempo': 'Mais recentes primeiro',
	'interface-ao-vivo': 'Ao vivo',
	'interface-pausado': 'Pausado',
	'interface-falha': 'Sem conexão',
	'interface-na-fila': 'na fila',
	'interface-analisadas': 'analisadas',
	'interface-revertidas': 'revertidas',
	'interface-avisos': 'avisos',
	'interface-consultando': 'Consultando as mudanças recentes…',
	'interface-atualizado': 'Atualizado há $1 s',
	'interface-risco': 'Risco $1',
	'interface-abrir-diff': 'Abrir o diff na wiki',
	'interface-alteracoes': 'Alterações',
	'interface-estilo-diff': 'Estilo do diff',
	'interface-diff-lado': 'Lado a lado',
	'interface-diff-unificado': 'Unificado',
	'interface-voltar': 'Wikipédia',
	'interface-voltar-dica': 'Voltar à Wikipédia',
	'interface-tema': 'Tema: $1 (clique para trocar)',
	'interface-tema-auto': 'automático, como na wiki',
	'interface-tema-claro': 'claro',
	'interface-tema-escuro': 'escuro',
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
	'interface-ores': 'ORES $1%',
	'interface-ores-dica': 'ORES: dano provável $1%, má-fé provável $2%',
	'interface-sem-motivos': 'nada suspeito',
	'interface-tecla-espaco': 'Espaço',
	'interface-modo-barra': 'Barra de ações',
	'interface-modo-icones': 'Ícones (Atalaia e Ronda)',
	'interface-modo-ronda': 'Barra do Ronda',
	'interface-sem-ronda': 'Para usar a barra do Ronda aqui, instale o Ronda (versão 0.16.0 ou mais nova).',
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

	'interface-filas': 'Filas',
	'interface-aba-dica': 'Clique para ver esta fila; clique duas vezes para editá-la',
	'interface-nova-fila': 'Nova fila',
	'interface-editar-fila': 'Editar os filtros desta fila',
	'interface-blocos': 'Blocos',
	'interface-coluna-esquerda': 'Blocos da esquerda',
	'interface-coluna-direita': 'Blocos da direita',
	'interface-demo': 'Demonstração',
	'interface-demo-sair': 'sair',
	'interface-demo-dica': 'Wiki de mentira: as edições são exemplos e nada é gravado na Wikipédia',
	'interface-demo-abrir': 'Experimentar o modo de demonstração',
	'interface-demo-abrir-dica': '(edições de exemplo; nada é gravado na wiki)',
	'interface-conferindo': 'Conferindo se a edição ainda é a atual…',
	'interface-pulada': 'Pulada: $2 já editou "$1" depois.',
	'interface-pulada-apagada': 'Pulada: "$1" não existe mais.',
	'interface-pagina-apagada': 'A página não existe mais.',
	'interface-puladas': 'puladas',

	/* ---------------- Editor de filas ---------------- */
	'fila-ed-titulo': 'Fila "$1"',
	'fila-ed-titulo-nova': 'Nova fila',
	'fila-ed-nome-nova': 'Nova fila',
	'fila-ed-dica': 'Deixe em branco o que não quiser filtrar. Os filtros valem a partir da próxima consulta.',
	'fila-ed-excluir': 'Excluir a fila',
	'fila-ed-secao-fonte': 'Fonte',
	'fila-ed-secao-quem': 'De quem',
	'fila-ed-secao-oque': 'O quê',
	'fila-ed-secao-ordem': 'Ordem',
	'fila-ed-nome': 'Nome',
	'fila-ed-fonte': 'Fonte',
	'fila-ed-fonte-recentes': 'Mudanças recentes',
	'fila-ed-fonte-novas': 'Páginas novas',
	'fila-ed-fonte-vigiadas': 'Minhas páginas vigiadas',
	'fila-ed-excluir-autopatrulhadas': 'Excluir as autopatrulhadas (se você puder patrulhar)',
	'fila-ed-grupos-incluir': 'Só usuários destes grupos (ex.: extendedconfirmed)',
	'fila-ed-grupos-excluir': 'Excluir usuários destes grupos (ex.: autoreviewer, sysop)',
	'fila-ed-edicoes-min': 'Edições do usuário: no mínimo',
	'fila-ed-edicoes-max': 'Edições do usuário: no máximo',
	'fila-ed-idade-max': 'Idade da conta: no máximo (dias)',
	'fila-ed-ores-min': 'ORES: dano provável de pelo menos (%)',
	'fila-ed-delta-min': 'Bytes mudados: no mínimo (negativo = remoções)',
	'fila-ed-delta-max': 'Bytes mudados: no máximo',
	'fila-ed-etiquetas-incluir': 'Só com estas etiquetas (ex.: mw-blank, mw-replace)',
	'fila-ed-etiquetas-excluir': 'Sem estas etiquetas (ex.: mw-rollback)',
	'fila-ed-titulo-incluir': 'Título: só os que combinam com (expressão regular)',
	'fila-ed-titulo-excluir': 'Título: excluir os que combinam com (expressão regular)',

	/* ---------------- Blocos ---------------- */
	'blocos-fila': 'Fila',
	'blocos-usuario': 'Usuário',
	'blocos-mover-esquerda': 'Mover para a coluna da esquerda',
	'blocos-mover-direita': 'Mover para a coluna da direita',
	'blocos-coluna-vazia': 'Arraste um bloco para cá',
	'blocos-pontuacao': 'Pontuação',
	'blocos-pagina': 'Página',
	'blocos-contribuicoes-titulo': 'Contribuições do usuário',
	'blocos-sessao': 'Sessão',
	'blocos-largura': 'Arraste para mudar a largura dos blocos',
	'blocos-altura': 'Arraste para mudar a altura do bloco de cima',
	'blocos-recolher': 'Recolher',
	'blocos-expandir': 'Expandir',
	'blocos-fechar': 'Fechar (reabra pelo botão Blocos, no topo)',
	'blocos-nenhum': 'Nenhum bloco aberto. Use o botão Blocos, no topo.',
	'blocos-restaurar': 'Restaurar o arranjo padrão',
	'blocos-erro': 'Este bloco não pôde ser mostrado.',
	'blocos-sem-edicao': 'Nenhuma edição aberta.',
	'blocos-contribuicoes': 'contribuições',
	'blocos-registros': 'registros',
	'blocos-registro-bloqueios': 'bloqueios',
	'blocos-conta': 'Conta',
	'blocos-conta-idade': 'criada em $1 (há $2 {{PLURAL:$2|dia|dias}})',
	'blocos-edicoes': 'Edições',
	'blocos-grupos': 'Grupos',
	'blocos-nenhum-grupo': 'nenhum',
	'blocos-bloqueio': 'Bloqueio',
	'blocos-bloqueado-ate': 'bloqueado até $1 (por $2)',
	'blocos-indefinido': 'tempo indefinido',
	'blocos-nao-bloqueado': 'não está bloqueado',
	'blocos-bloqueios-anteriores': 'Bloqueios',
	'blocos-ultimo-bloqueio': 'último em $1 $2',
	'blocos-nenhum-bloqueio': 'nenhum',
	'blocos-revertidas': 'Revertidas',
	'blocos-revertidas-texto': '$1 de $2 ($3%)',
	'blocos-sem-contribuicoes': 'sem contribuições',
	'blocos-filtros': 'Filtro de abusos',
	'blocos-nenhum-filtro': 'nada nos últimos 30 dias',
	'blocos-ver': 'ver',
	'blocos-avisos-recentes': 'Avisos ($1 dias)',
	'blocos-nenhum-aviso': 'nenhum aviso',
	'blocos-total': 'Total',
	'blocos-protecao': 'Proteção',
	'blocos-sem-protecao': 'nenhuma',
	'blocos-vigilantes': 'Vigilantes',
	'blocos-criada': 'Criada',
	'blocos-criada-por': 'em $1, por $2',
	'blocos-ultimas-edicoes': 'Últimas edições',
	'blocos-reversao': 'reversão',
	'blocos-revertida': 'revertida',
	'blocos-sessao-vazia': 'O que você fizer nesta sessão aparece aqui, com a opção de desfazer.',
	'blocos-sessao-reversao': 'Reverteu $1 em $2 $3',
	'blocos-sessao-aviso': 'Avisou $1: $3',
	'blocos-sessao-pedido': 'Pediu o bloqueio de $1',
	'blocos-sessao-bloqueio': 'Bloqueou $1 ($3)',
	'blocos-sessao-patrulha': 'Patrulhou $2',
	'blocos-sessao-agradecimento': 'Agradeceu $1 ($2)',
	'blocos-sessao-boas-vindas': 'Deu boas-vindas a $1',
	'blocos-sessao-desfeito': 'Desfez em $2',
	'blocos-sessao-outro': '$2',
	'blocos-desfazer': 'desfazer',
	'blocos-sessao-er': 'Propôs a ER de $2 ($3)',
	'blocos-outras-wikis': 'Outras wikis',
	'blocos-global-nada': 'nenhum bloqueio fora daqui',
	'blocos-travada': 'travada globalmente',
	'blocos-bloqueio-global': 'bloqueio global',
	'blocos-bloqueado-em': 'bloqueado em {{PLURAL:$1|1 wiki|$1 wikis}}:',
	'blocos-desbloquear': 'desbloquear',

	/* ---------------- Preferências ---------------- */
	'pref-intervalo': 'Segundos entre as consultas',
	'pref-limite': 'Edições pedidas por consulta',
	'pref-dominios': 'Domínios (números separados por |; vazio = todos)',
	'pref-usuarios': 'Edições de',
	'pref-usuarios-todos': 'Todos',
	'pref-usuarios-novatos': 'Só contas novas',
	'pref-pular-superadas': 'Ao abrir, pular edições que outra pessoa já editou depois',
	'pref-boas-vindas-aviso': 'Boas-vindas ({{subst:bv}}) junto do primeiro aviso, se a discussão ainda não existe',
	'pref-sugerir-bloqueio': 'Ao avisar quem já recebeu o último aviso, sugerir o bloqueio',
	'pref-aprovar-agradecer': '"Boa edição" também agradece',
	'pref-aprovar-boas-vindas': '"Boa edição" dá boas-vindas a contas sem discussão',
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

	/* ---------------- Filtros de edições (Atalaia-filtros.js) ---------------- */
	'filtros-titulo': 'Filtros de edições',
	'filtros-dica': 'Filtros por expressões regulares, para todas as filas: cada um oculta, destaca, fixa no topo, toca um som ou notifica as edições que casarem. Nada é gravado até você clicar em Salvar.',
	'filtros-sem-login': 'Entre na sua conta para ter a sua lista de filtros.',
	'filtros-sua-lista': 'Sua lista:',
	'filtros-lista-de': 'Lista seguida:',
	'filtros-lista-config': 'Filtros do common.js (filtros.lista)',
	'filtros-vazio': 'Nenhum filtro ainda. Crie um com "Novo filtro" ou copie de uma lista seguida.',
	'filtros-pagina-inexistente': 'Esta página não existe.',
	'filtros-erro-pagina': 'A página não pôde ser lida: $1',
	'filtros-novo': 'Novo filtro',
	'filtros-novo-nome': 'Novo filtro',
	'filtros-sem-nome': '(sem nome)',
	'filtros-json': 'Editar como JSON',
	'filtros-json-titulo': 'Filtros em JSON',
	'filtros-json-dica': 'O mesmo texto da sua página de filtros. Cada condição aceita uma expressão regular ou uma lista delas.',
	'filtros-editar': 'Editar',
	'filtros-subir': 'Subir',
	'filtros-descer': 'Descer',
	'filtros-excluir': 'Excluir',
	'filtros-copiar': 'Copiar para a sua lista',
	'filtros-copiado': '"$1" copiado para a sua lista. Clique em Salvar para gravar.',
	'filtros-ligar': 'Ligado',
	'filtros-acertos': '$1 {{PLURAL:$1|edição|edições}} nesta sessão',
	'filtros-secao-geral': 'Geral',
	'filtros-usar': 'Usar os filtros de edições',
	'filtros-volume': 'Volume dos sons',
	'filtros-ouvir': 'Ouvir',
	'filtros-seguir': 'Listas seguidas (uma página por linha)',
	'filtros-seguir-dica': 'Páginas JSON de filtros de outras pessoas (por exemplo, Usuário:Fulano/Atalaia-filtros.json). Elas valem para você, só para leitura; cada filtro pode ser desligado.',
	'filtros-salvos': 'Filtros salvos.',
	'filtros-resumo': 'Filtros do Atalaia ($1)',
	'filtros-editor-titulo': 'Filtro "$1"',
	'filtros-editor-novo': 'Novo filtro',
	'filtros-secao-condicoes': 'Condições',
	'filtros-dica-condicoes': 'Uma expressão regular por linha (JavaScript, como no regex101.com). Deixe em branco o que não quiser usar; todos os campos preenchidos precisam casar. Num campo com várias linhas, basta uma (ou todas, com a opção abaixo).',
	'filtros-secao-quem': 'Onde e quem',
	'filtros-secao-acoes': 'Ações',
	'filtros-campo-nome': 'Nome',
	'filtros-campo-ativo': 'Ligado',
	'filtros-campo-titulo': 'Título',
	'filtros-campo-resumo': 'Resumo',
	'filtros-campo-usuario': 'Usuário',
	'filtros-campo-etiquetas': 'Etiquetas',
	'filtros-campo-adicionado': 'Texto acrescentado',
	'filtros-campo-removido': 'Texto removido',
	'filtros-campo-todos': 'Todas as linhas de um campo precisam casar',
	'filtros-campo-maiusculas': 'Diferenciar maiúsculas de minúsculas',
	'filtros-campo-dominios': 'Domínios',
	'filtros-campo-isentos': 'Grupos isentos',
	'filtros-campo-edicoes-max': 'Só contas com até N edições',
	'filtros-dica-titulo': 'Título da página, com o domínio (ex.: ^Usuário\\(a\\):)',
	'filtros-dica-resumo': 'Resumo da edição',
	'filtros-dica-usuario': 'Nome do usuário',
	'filtros-dica-etiquetas': 'Basta uma das etiquetas da edição casar (ex.: ^mw-blank$)',
	'filtros-dica-adicionado': 'O que a edição acrescentou (nas linhas mudadas, só os trechos novos). O diff é baixado só quando as outras condições já casaram.',
	'filtros-dica-removido': 'O que a edição tirou (nas linhas mudadas, só os trechos tirados)',
	'filtros-dica-dominios': 'Números separados por |, ex.: 0|2. Em branco: todos',
	'filtros-dica-isentos': 'Quem tem algum destes grupos não é filtrado (ex.: extendedconfirmed, autoreviewer)',
	'filtros-acao-ocultar': 'Ocultar',
	'filtros-acao-ocultar-dica': 'Ocultar: a edição não entra na fila (vale mais que as outras ações)',
	'filtros-acao-destacar': 'Destacar com a cor',
	'filtros-acao-fixar': 'Fixar',
	'filtros-acao-fixar-dica': 'Fixar no topo da fila (é a próxima a abrir)',
	'filtros-acao-som': 'Som',
	'filtros-acao-notificar': 'Notificar',
	'filtros-acao-notificar-dica': 'Notificação do sistema (quando a janela não está à vista)',
	'filtros-cor-nenhuma': 'Sem destaque',
	'filtros-cor-vermelho': 'Vermelho',
	'filtros-cor-laranja': 'Laranja',
	'filtros-cor-amarelo': 'Amarelo',
	'filtros-cor-verde': 'Verde',
	'filtros-cor-azul': 'Azul',
	'filtros-cor-roxo': 'Roxo',
	'filtros-som-nenhum': 'Sem som',
	'filtros-som-bipe': 'Bipe',
	'filtros-som-duplo': 'Bipe duplo',
	'filtros-som-alarme': 'Alarme',
	'filtros-som-suave': 'Suave',
	'filtros-som-arquivo': 'Arquivo de áudio',
	'filtros-som-endereco': 'Endereço do arquivo (https://)',
	'filtros-testar': 'Testar com a edição aberta',
	'filtros-testar-casou': 'Casa com a edição em "$1".',
	'filtros-testar-nao-casou': 'Não casa com a edição em "$1".',
	'filtros-erro-regex': '$1: expressão inválida "$2" ($3)',
	'filtros-erro-sem-condicao': 'O filtro precisa de ao menos uma condição (título, resumo, usuário, etiquetas ou texto).',
	'filtros-erro-cor': 'Cor desconhecida: "$1" (use vermelho, laranja, amarelo, verde, azul ou roxo)',
	'filtros-erro-som': 'Som desconhecido: "$1" (use bipe, duplo, alarme, suave ou um endereço https://)',
	'filtros-erro-json': 'JSON inválido: $1',
	'filtros-erro-formato': 'O JSON precisa ser { "filtros": [ … ] } ou uma lista de filtros.',
	'filtros-casou': 'Filtro de edições: $1',
	'filtros-fixada': 'Fixada no topo por um filtro de edições',
	'filtros-notificacao-titulo': 'Atalaia: filtro "$1"',

	/* ---------------- Ronda ---------------- */
	'ronda-pelo-ronda': '(pelo Ronda)',
	'ronda-revertido-pelo-ronda': 'Revertido pelo Ronda.',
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
	"usuario": "<path d=\"M12 11a6 6 0 016 6v2H2v-2a6 6 0 016-6z\"/><circle cx=\"10\" cy=\"5\" r=\"4\"/>",
	"reverter-avisar": "<path d=\"m11.76 12.463-5.213 5.216a1 1 0 01-.394.242L1.91 19.335.64 18.076l1.413-4.243c.049-.146.133-.28.242-.39l5.222-5.222zM14.124 1.5l-3 3H14a6 6 0 016 6V14h-2v-3.5a4 4 0 00-4-4h-2.876l3 3-1.414 1.414-4.707-4.707V4.793L12.71.086z\"/>",
	"bloquear": "<path d=\"m19.254 17.84-1.414 1.414-2.224-2.224A9 9 0 012.97 4.383L.87 2.285 2.285.871zM4.394 5.808a7 7 0 009.798 9.798L12.585 14H6v-1.125c0-1.487 1.173-2.702 2.658-2.803zM10 1a9 9 0 018.122 12.88l-1.528-1.528a7 7 0 00-8.946-8.946l-1.529-1.53A9 9 0 0110 1.001Z\"/><path d=\"M10 5c1.105 0 2 .881 2 1.969 0 .235-.044.459-.121.668l-2.53-2.53Q9.659 5.002 10 5\"/>",
	"aprovar": "<path d=\"M14 17h-4v-2h4zm2.404-13.163L6.22 16.8H4.9L.1 13.2l1.2-1.6 4.02 3.015 9.517-12.02zM17 13h-4v-2h4zm3-4h-4V7h4z\"/>",
	"boas-vindas": "<path d=\"M19 10.414 10.414 19H1V1h18zM3 17h6.5V9.5H17V3H3z\"/>",
	"eliminacao": "<path d=\"M11 16H9v-2h2zM10 4c1.015 0 1.794.425 2.302 1.031.48.575.698 1.287.698 1.892 0 .915-.36 1.525-.799 1.984-.19.2-.408.382-.56.514a4 4 0 00-.403.389c-.159.185-.238.519-.238 1.164V12H9v-1.026c0-.645.04-1.671.72-2.465.21-.246.432-.444.61-.598.193-.168.316-.271.426-.386.162-.17.244-.306.244-.602 0-.164-.07-.415-.232-.609C10.63 6.152 10.41 6 10 6c-.604 0-1 .476-1 1v.5H7V7c0-1.476 1.144-3 3-3\"/><path d=\"M18 20H2V0h16zM4 18h12V2H4z\"/>",
	"demo": "<path d=\"M7 3H5.5V1h9v2H13v5.7l6 7.7V19H1v-2.6l6-7.7zm4 6.3V3H9v6.3L4.6 15h10.8z\"/>",
	"global": "<path d=\"M10 1a9 9 0 110 18 9 9 0 010-18M8.028 11c.1 1.846.473 3.431.97 4.552.295.661.594 1.073.824 1.292.081.077.14.117.178.138a1 1 0 00.178-.138c.23-.22.529-.63.823-1.292.498-1.12.87-2.706.97-4.552zm-4.956 0a7 7 0 004.122 5.413C6.557 15.001 6.13 13.11 6.025 11zm10.903 0c-.104 2.11-.533 4-1.17 5.413A7 7 0 0016.928 11zm-6.78-7.414A7 7 0 003.071 9h2.953c.104-2.11.531-4.001 1.17-5.414ZM10 3.016a1 1 0 00-.178.14c-.23.22-.53.63-.823 1.292-.498 1.12-.87 2.706-.97 4.552h3.943c-.101-1.846-.473-3.431-.971-4.552-.294-.661-.593-1.073-.823-1.292a1 1 0 00-.178-.14m2.805.57c.638 1.413 1.066 3.303 1.17 5.414h2.953a7 7 0 00-4.123-5.414\"/>",
	"blocos": "<path d=\"M15 17H7v-2h8zM5 15H1v-4h4zm14-2H7v-2h12zm-4-4H7V7h8zM5 7H1V3h4zm14-2H7V3h12z\"/>",
	"arrastar": "<path d=\"M2 7h16v2H2zm0 4h16v2H2zM10 .5l3 3V4H7v-.5zm0 19 3-3V16H7v.5z\"/>",
	"recolher": "<path d=\"m10 8.1-5.3 5.3L3.3 12l6-6h1.4l6 6-1.4 1.4z\"/>",
	"expandir": "<path d=\"m16.7 8-6 6H9.3l-6-6 1.4-1.4 5.3 5.3 5.3-5.3z\"/>",
	"adicionar": "<path d=\"M11 9h7v2h-7v7H9v-7H2V9h7V2h2z\"/>",
	"filtrar": "<path d=\"m19 3.63-6 7.71V19H7v-7.66L1 3.63V1h18zM9 10.66V17h2v-6.34L16.95 3H3.05z\"/>",
	"tema": "<path d=\"m7.866 15.696-1 1.733-1.732-1 1-1.733zm7 .732-1.732 1-1-1.732 1.732-1zm-4.66-10.423a4 4 0 010 7.99L10 14a4 4 0 010-8zM10 12a2 2 0 00.204-3.99L10 8zm-6-1H2V9h2zm14 0h-2V9h2zM7.866 4.304l-1.732 1-1-1.733 1.732-1zm7-.732-1 1.732-1.732-1 1-1.732z\"/>",
	"voltar": "<path d=\"M8.124 5.335 4.077 9.5H18v2H4.07l4.054 4.188-1.437 1.391L1 11.196V9.804L6.69 3.94l1.434 1.394Z\"/>",
	"filtros": "<path d=\"M17.864 2.797a15 15 0 01-.392 15.234l-.624 1-1.695-1.061.623-.998a13 13 0 00.34-13.203l-.99-1.784 1.748-.97zM4.848 2.03l-.624.998a13 13 0 00-.34 13.203l.99 1.784-1.748.97-.99-1.782A15 15 0 012.528 1.97l.625-1zM8 16H6v-2h2zm3.995-8.709L14 6.134l1 1.732-2 1.155 1.928 1.113-1 1.732-1.93-1.115.001 2.248-1.999.002-.002-2.248-1.927 1.113-1-1.732L9 9.02 7 7.866l1-1.732 1.995 1.152V5.001l2-.002z\"/>",
	"fixar": "<path d=\"M16 2h-2v4.764l3 5.936V14h-6v6H9v-6H3v-1.3l3-5.936V2H4V0h12zM8 7.236 5.618 12h8.764L12 7.236V2H8z\"/>",
	"som": "<path d=\"M9 4v12l-1.7.7L3.6 13H0V7h3.6l3.7-3.7zM4.4 9H2v2h2.4L7 13.6V6.4zM15.1.6a13.3 13.3 0 010 18.8l-1.56-1.3a11.3 11.3 0 000-16.2zm-3 3.5a7.8 7.8 0 010 11.8l-1.56-1.3a5.8 5.8 0 000-9.2z\"/>",
	"destacar": "<path d=\"M18 19H2v-2h16zm.414-14L8.001 15.414l-1.208-1.208L6 15H2v-1l2.293-2.294L3.086 10.5 13.5.086zm-12.5 5.5 2.087 2.086L15.586 5 13.5 2.914z\"/>",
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
 * Parâmetros da consulta de uma fila.
 * Fontes: 'recentes' (list=recentchanges), 'novas' (só criação de páginas) e
 * 'vigiadas' (list=watchlist, as páginas vigiadas de quem usa).
 * @param {Object} def Definição da fila (atalaia.config.filas[ n ]): fonte, dominios,
 *   usuarios, naoPatrulhadas, excluirAutopatrulhadas, robos, proprias, novas
 * @param {Object} opts { patrol: boolean, eu: string, desde: timestamp|null, ores: boolean, limite: número }
 */
function parametros( def, opts ) {
	var vigiadas = def.fonte === 'vigiadas',
		x = vigiadas ? 'wl' : 'rc',
		show = [],
		p = {
			action: 'query',
			list: vigiadas ? 'watchlist' : 'recentchanges'
		},
		dominios = [].concat( def.dominios === undefined || def.dominios === null ? [] : def.dominios )
			.join( '|' ).split( '|' ).filter( function ( d ) {
				return String( d ).trim() !== '';
			} );

	p[ x + 'prop' ] = ( vigiadas ? 'ids|title|flags|user|timestamp|comment|parsedcomment|sizes|tags' :
		'title|ids|sizes|flags|user|timestamp|comment|parsedcomment|tags' ) +
		( opts.ores !== false ? '|oresscores' : '' ) + ( opts.patrol ? ( vigiadas ? '|patrol' : '|patrolled' ) : '' );
	p[ x + 'type' ] = def.fonte === 'novas' ? 'new' : def.novas === false ? 'edit' : 'edit|new';
	p[ x + 'limit' ] = Math.max( 1, Math.min( 500, Number( opts.limite || def.limite ) || 100 ) );
	p[ x + 'dir' ] = 'older';
	if ( dominios.length ) {
		p[ x + 'namespace' ] = dominios.join( '|' );
	}
	if ( !def.robos ) {
		show.push( '!bot' );
	}
	if ( def.naoPatrulhadas && opts.patrol ) {
		show.push( '!patrolled' );
	}
	if ( def.excluirAutopatrulhadas && opts.patrol ) {
		show.push( '!autopatrolled' );
	}
	if ( def.usuarios === 'anonimos' ) {
		show.push( 'anon' );
	} else if ( def.usuarios === 'registrados' ) {
		show.push( '!anon' );
	}
	if ( show.length ) {
		p[ x + 'show' ] = show.join( '|' );
	}
	if ( !def.proprias && opts.eu ) {
		p[ x + 'excludeuser' ] = opts.eu;
	}
	if ( opts.desde ) {
		p[ x + 'end' ] = opts.desde;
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
		rcids: rc.rcid ? [ rc.rcid ] : []
	};
}

function pct( p ) {
	return Math.round( p * 100 );
}

/**
 * Pontuação de uma edição (maior = mais suspeita), com o detalhe de cada parcela.
 * @param {Object} item
 * @param {Object|null} info { editcount, registration, groups } da conta, se conhecida
 * @param {Object} pesos atalaia.config.pontuacao
 * @param {number} [nivel] Maior nível de aviso já recebido (0 = nenhum)
 * @param {number} [novato] Limite de edições de uma conta novata
 * @param {Object} [perfil] Histórico do usuário (atalaia.perfis): { bloqueios, bloqueado, revertidas, filtros }
 * @return {Object} { pontos, motivos: [ texto ], detalhes: [ { texto, pontos } ] }
 */
function pontuar( item, info, pesos, nivel, novato, perfil, agora ) {
	var p = 0,
		motivos = [],
		detalhes = [],
		etq = pesos.etiquetas || {};

	/* Conta de confiança: só o grupo que mais desconta */
	function grupoDeConfianca( dados, tabela ) {
		var melhor = null;

		( ( dados && dados.groups ) || [] ).forEach( function ( g ) {
			if ( tabela && typeof tabela[ g ] === 'number' && ( !melhor || tabela[ g ] < tabela[ melhor ] ) ) {
				melhor = g;
			}
		} );
		if ( melhor && tabela[ melhor ] < 0 ) {
			soma( tabela[ melhor ], atalaia.msg( 'fila-motivo-grupo', atalaia.messages[ 'grupo-' + melhor ] ? atalaia.msg( 'grupo-' + melhor ) : melhor ), false );
		}
	}

	function soma( valor, texto, motivo ) {
		valor = Math.round( valor );
		if ( !valor ) {
			return;
		}
		p += valor;
		detalhes.push( { texto: texto, pontos: valor } );
		if ( motivo ) {
			motivos.push( texto );
		}
	}

	if ( item.ores.dano !== null ) {
		soma( item.ores.dano * pesos.dano, atalaia.msg( 'fila-motivo-dano', pct( item.ores.dano ) ), item.ores.dano >= 0.5 );
	}
	if ( item.ores.boaFe !== null ) {
		soma( ( 1 - item.ores.boaFe ) * pesos.maFe, atalaia.msg( 'fila-motivo-ma-fe', pct( 1 - item.ores.boaFe ) ), item.ores.boaFe < 0.5 );
	}
	if ( item.anonimo ) {
		soma( pesos.anonimo, atalaia.msg( 'fila-motivo-ip' ), true );
	} else if ( item.temporario ) {
		soma( pesos.temporario, atalaia.msg( 'fila-motivo-temporario' ), true );
	} else if ( info && typeof info.editcount === 'number' && info.editcount <= ( novato === undefined ? 50 : novato ) ) {
		soma( pesos.novato, atalaia.msg( 'fila-motivo-novato', info.editcount ), true );
	}
	grupoDeConfianca( info, pesos.grupos );
	if ( nivel > 0 ) {
		soma( nivel * pesos.aviso, atalaia.msg( 'fila-motivo-avisado', nivel ), true );
	}
	if ( perfil ) {
		if ( perfil.bloqueado ) {
			soma( pesos.bloqueado || 0, atalaia.msg( 'fila-motivo-bloqueado' ), true );
		}
		pontosBloqueios( perfil.datasBloqueios || [], pesos.bloqueiosAnteriores || [], agora || Date.now() ).forEach( function ( b ) {
			soma( b.pontos, b.dias ? atalaia.msg( 'fila-motivo-bloqueio-anterior', b.dias ) : atalaia.msg( 'fila-motivo-bloqueio-anterior-hoje' ), true );
		} );
		if ( perfil.revertidas >= 0.2 ) {
			soma( perfil.revertidas * ( pesos.revertidas || 0 ), atalaia.msg( 'fila-motivo-revertidas', pct( perfil.revertidas ) ), true );
		}
		if ( perfil.travada || ( perfil.bloqueiosGlobais && perfil.bloqueiosGlobais.length ) ) {
			soma( pesos.global || 0, atalaia.msg( perfil.travada ? 'fila-motivo-travada' : 'fila-motivo-bloqueio-global' ), true );
		}
		if ( perfil.outrasWikis && perfil.outrasWikis.length ) {
			soma( Math.min( perfil.outrasWikis.length, 3 ) * ( pesos.outraWiki || 0 ),
				atalaia.msg( 'fila-motivo-outras-wikis', perfil.outrasWikis.length ), true );
		}
		if ( perfil.filtros ) {
			soma( Math.min( perfil.filtros, 5 ) * ( pesos.filtro || 0 ), atalaia.msg( 'fila-motivo-filtros', perfil.filtros ), true );
		}
	}
	if ( item.delta <= -500 ) {
		soma( pesos.remocao, atalaia.msg( 'fila-motivo-remocao', -item.delta ), true );
	}
	if ( item.novo ) {
		soma( pesos.nova, atalaia.msg( 'fila-motivo-nova' ), false );
	}
	item.etiquetas.forEach( function ( t ) {
		if ( typeof etq[ t ] === 'number' ) {
			soma( etq[ t ], atalaia.msg( 'fila-motivo-etiqueta', t ), etq[ t ] >= 10 );
		}
	} );

	return { pontos: Math.max( 0, Math.round( p ) ), motivos: motivos, detalhes: detalhes };
}

/**
 * Pontos de cada bloqueio anterior pela idade: a primeira faixa (em ordem crescente de
 * dias) em que ele cabe. Só os 3 que valem mais; os que não somam nada ficam fora.
 * @param {number[]} datas ms
 * @param {Object[]} faixas [ { dias, pontos } ]
 * @param {number} agora ms
 * @return {Object[]} [ { dias, pontos } ], do que vale mais para o que vale menos
 */
function pontosBloqueios( datas, faixas, agora ) {
	var ordem = faixas.slice().sort( function ( a, b ) {
		return a.dias - b.dias;
	} );

	return datas.map( function ( t ) {
		var dias = Math.max( 0, Math.floor( ( agora - t ) / 864e5 ) ),
			f = ordem.filter( function ( x ) {
				return ( agora - t ) < x.dias * 864e5;
			} )[ 0 ];

		return { dias: dias, pontos: f ? f.pontos : 0 };
	} ).filter( function ( b ) {
		return b.pontos > 0;
	} ).sort( function ( a, b ) {
		return b.pontos - a.pontos || a.dias - b.dias;
	} ).slice( 0, 3 );
}

/** Lista de textos (vírgulas, quebras de linha ou |) normalizada, em minúsculas */
function lista( v ) {
	return ( Array.isArray( v ) ? v : String( v || '' ).split( /[\n,|]/ ) ).map( function ( x ) {
		return String( x ).trim().toLowerCase();
	} ).filter( Boolean );
}

function regex( texto ) {
	if ( !texto ) {
		return null;
	}
	try {
		return new RegExp( texto, 'i' );
	} catch ( e ) {
		return null;
	}
}

/**
 * A edição entra na fila? (filtros que a API não faz sozinha)
 * @param {Object} item
 * @param {Object|null} info Dados da conta (null para IPs e contas temporárias)
 * @param {Object} def Definição da fila. Além dos filtros da consulta: novato (limite de
 *   edições de "novatos"), gruposIncluir / gruposExcluir, edicoesMin / edicoesMax,
 *   idadeMax (dias), oresMin (%), deltaMin / deltaMax (bytes), etiquetasIncluir /
 *   etiquetasExcluir, tituloIncluir / tituloExcluir (expressões regulares)
 * @param {Object} opts { eu, listaBranca: [], agora }
 */
function passa( item, info, def, opts ) {
	var grupos = info ? ( info.groups || [] ).map( function ( g ) {
			return g.toLowerCase();
		} ) : [ '*' ],
		edicoes = info && typeof info.editcount === 'number' ? info.editcount : 0,
		incluir = lista( def.gruposIncluir ),
		excluir = lista( def.gruposExcluir ),
		etqIn = lista( def.etiquetasIncluir ),
		etqOut = lista( def.etiquetasExcluir ),
		etiquetas = item.etiquetas.map( function ( t ) {
			return t.toLowerCase();
		} ),
		reIn = regex( def.tituloIncluir ),
		reOut = regex( def.tituloExcluir ),
		temInfo = !!info && typeof info.editcount === 'number',
		idade;

	if ( !item.revid || item.oculto ) {
		return false;
	}
	if ( !def.proprias && item.usuario === opts.eu ) {
		return false;
	}
	if ( !def.robos && item.robo ) {
		return false;
	}
	if ( ( opts.listaBranca || [] ).indexOf( item.usuario ) !== -1 ) {
		return false;
	}
	if ( def.usuarios === 'novatos' && !item.anonimo && !item.temporario &&
		!( temInfo && info.editcount <= ( def.novato === undefined ? 50 : def.novato ) ) ) {
		return false;
	}
	if ( def.usuarios === 'temporarios' && !item.temporario ) {
		return false;
	}
	// Grupos (IPs e contas temporárias contam como "*")
	if ( incluir.length && !incluir.some( function ( g ) {
		return grupos.indexOf( g ) !== -1;
	} ) ) {
		return false;
	}
	if ( excluir.length && excluir.some( function ( g ) {
		return grupos.indexOf( g ) !== -1;
	} ) ) {
		return false;
	}
	if ( typeof def.edicoesMin === 'number' && edicoes < def.edicoesMin ) {
		return false;
	}
	if ( typeof def.edicoesMax === 'number' && def.edicoesMax >= 0 && edicoes > def.edicoesMax && ( temInfo || !item.anonimo ) ) {
		return false;
	}
	if ( typeof def.idadeMax === 'number' && def.idadeMax > 0 && info && info.registration ) {
		idade = ( ( opts.agora || Date.now() ) - Date.parse( info.registration ) ) / 864e5;
		if ( idade > def.idadeMax ) {
			return false;
		}
	}
	if ( typeof def.oresMin === 'number' && def.oresMin > 0 && ( item.ores.dano === null || item.ores.dano * 100 < def.oresMin ) ) {
		return false;
	}
	if ( typeof def.deltaMin === 'number' && item.delta < def.deltaMin ) {
		return false;
	}
	if ( typeof def.deltaMax === 'number' && item.delta > def.deltaMax ) {
		return false;
	}
	if ( etqIn.length && !etqIn.some( function ( t ) {
		return etiquetas.indexOf( t ) !== -1;
	} ) ) {
		return false;
	}
	if ( etqOut.length && etqOut.some( function ( t ) {
		return etiquetas.indexOf( t ) !== -1;
	} ) ) {
		return false;
	}
	if ( reIn && !reIn.test( item.pagina ) ) {
		return false;
	}
	if ( reOut && reOut.test( item.pagina ) ) {
		return false;
	}
	return true;
}

/**
 * Confere a edição contra o histórico atual da página, logo antes de mostrá-la.
 * @param {Object} item
 * @param {Array} revs Revisões da página, da mais nova para a mais antiga ({ revid, user, size })
 * @return {Object} { estado: 'atual' | 'superada' | 'apagada', por, item }
 *   'atual': o item volta compactado, cobrindo todas as edições seguidas do usuário
 *   (da primeira, que pode ser anterior à fila, até a mais nova), como na reversão;
 *   'superada': alguém editou depois (por = quem); 'apagada': a página não existe mais.
 */
function conferir( item, revs ) {
	var n = 0,
		base, novo;

	if ( !revs || !revs.length ) {
		return { estado: 'apagada', item: item };
	}
	if ( revs[ 0 ].user !== item.usuario || revs[ 0 ].revid < item.revid ) {
		return { estado: 'superada', por: revs[ 0 ].user || '?', item: item };
	}
	while ( n < revs.length && revs[ n ].user === item.usuario ) {
		n++;
	}
	base = revs[ n ] || null;
	novo = $.extend( {}, item, {
		revid: revs[ 0 ].revid,
		oldRevid: base ? base.revid : ( n >= revs.length && revs.length < 50 ? 0 : item.oldRevid ),
		novo: !base && revs.length < 50 ? true : item.novo,
		contagem: Math.max( n, item.contagem || 1 ),
		revids: revs.slice( 0, n ).map( function ( r ) {
			return r.revid;
		} ).reverse()
	} );
	if ( typeof revs[ 0 ].size === 'number' && base && typeof base.size === 'number' ) {
		novo.delta = revs[ 0 ].size - base.size;
	} else if ( typeof revs[ 0 ].size === 'number' && novo.novo ) {
		novo.delta = revs[ 0 ].size;
	}
	novo.edicoes = revs.slice( 0, n );
	return { estado: 'atual', item: novo };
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
		// Filtros de edições (Atalaia-filtros.js): valem os das duas
		filtros: unirFiltros( a.filtros, b.filtros ),
		cor: b.cor || a.cor || '',
		fixado: !!( a.fixado || b.fixado ),
		motivos: ( b.motivos || [] ).concat( ( a.motivos || [] ).filter( function ( m ) {
			return ( b.motivos || [] ).indexOf( m ) === -1;
		} ) )
	} );
}

function unirFiltros( a, b ) {
	var r = ( a || [] ).slice();

	( b || [] ).forEach( function ( f ) {
		if ( !r.some( function ( x ) {
			return x.chave === f.chave;
		} ) ) {
			r.push( f );
		}
	} );
	return r;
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
	// Versões já vistas; várias filas podem dividir o mesmo objeto (opts.vistos)
	this.vistos = this.opts.vistos || {};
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
		// Uma edição marcada por um filtro de edições entra mesmo abaixo da pontuação mínima
		if ( ( n.pontos || 0 ) >= self.opts.minimo || ( n.filtros && n.filtros.length ) ) {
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

/** Ordena pela pontuação ou pelo horário; as fixadas por um filtro de edições ficam no topo */
Fila.prototype.ordenar = function () {
	var porTempo = this.opts.ordem === 'tempo';

	this.itens.sort( function ( a, b ) {
		var t = String( b.horario ).localeCompare( String( a.horario ) ) || b.revid - a.revid;

		return ( b.fixado ? 1 : 0 ) - ( a.fixado ? 1 : 0 ) ||
			( porTempo ? t : ( b.pontos || 0 ) - ( a.pontos || 0 ) || t );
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
 * Diff de uma edição (em cache): { corpo: HTML de action=compare, unificado } ou,
 * numa página nova, { novo: texto da primeira versão }. A tela e os filtros de
 * edições (Atalaia-filtros.js) usam a mesma busca.
 * @param {Object} item { oldRevid, revid }
 * @param {boolean} unificado difftype=inline (senão, table)
 */
function diff( item, unificado ) {
	var chave = 'diff:' + ( unificado ? 'u:' : '' ) + item.oldRevid + '-' + item.revid;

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
			return { corpo: ( d.compare && d.compare.body ) || '', unificado: !!unificado };
		} );
	} );
}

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
 * Consulta periódica às mudanças recentes (ou às páginas vigiadas) de uma fila.
 * @param {Function} aoChegar function ( itens normalizados, com .info )
 * @param {Object} [opts] { def: definição da fila (padrão: atalaia.config.fila),
 *   fator: function () → multiplicador do intervalo (filas em segundo plano consultam
 *   mais devagar), erro: function ( mensagem ), ok: function () }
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

/** Consulta já (ex.: ao trocar de aba), em vez de esperar o intervalo */
Consulta.prototype.agora = function () {
	clearTimeout( this.timer );
	if ( !this.parada && !this.pausada ) {
		this.ciclo();
	}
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
		espera = Math.max( 3, Number( atalaia.config.fila.intervalo ) || 15 ) * 1000 *
			( this.falhas ? Math.min( Math.pow( 2, this.falhas ), 8 ) : 1 ) *
			( this.opts.fator ? this.opts.fator() : 1 );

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
		self.ultima = Date.now();
		if ( self.opts.ok ) {
			self.opts.ok();
		}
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
		params = parametros( this.opts.def || atalaia.config.fila, {
			patrol: atalaia.can( 'patrol' ),
			eu: mw.config.get( 'wgUserName' ),
			desde: this.desde,
			ores: this.ores,
			limite: atalaia.config.fila.limite
		} );

	return atalaia.api.get( params ).then( function ( d ) {
		var lista = ( d.query && ( d.query.recentchanges || d.query.watchlist ) ) || [],
			itens = [];

		lista.forEach( function ( rc ) {
			var chave = rc.rcid || ( 'r' + rc.revid );

			if ( !self.rcids[ chave ] ) {
				self.rcids[ chave ] = true;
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
	pontosBloqueios: pontosBloqueios,
	pontuar: pontuar,
	passa: passa,
	conferir: conferir,
	juntar: function ( a, b ) {
		return corrigirOres( juntar( a, b ) );
	},
	Fila: Fila,
	Consulta: Consulta,
	diff: diff,
	usuarios: usuarios,
	cacheUsuarios: cacheUsuarios
};

}( window.atalaia ) );

/* ===== Atalaia-filtros.js ===== */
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

/* ===== Atalaia-acoes.js ===== */
/**
 * Atalaia — ações
 *
 * Operações sobre a edição em análise e o registro das ações da barra:
 * - reverter (rollback para vandalismo, com o direito; senão desfaz até a última
 *   versão de outra pessoa), reverter de boa-fé (pede o motivo) e "Reverter e avisar"
 *   com um aviso escolhido da lista de WP:AU (menu, teclas 1–9);
 * - avisar, com o nível sugerido pelos avisos anteriores e as boas-vindas no
 *   primeiro aviso. As marcas ocultas e os resumos são os mesmos do Ronda; com o
 *   Ronda instalado, o Avisar dele pode ser usado no lugar;
 * - sugestão de bloqueio para quem já recebeu o último aviso; bloquear (diálogo
 *   próprio, com os limites de reversor, ou o Bloquear do Ronda) e notificar vandalismo;
 * - boa edição (patrulha positiva), patrulhar, agradecer, boas-vindas, ignorar e navegar;
 * - perfil do usuário (bloqueios, revertidas, filtro de abusos) para o bloco Usuário
 *   e a pontuação; tudo o que é gravado avisa o hook atalaia.feito (bloco Sessão).
 *
 * Funções puras (tests/acoes.test.js, tests/recursos.test.js): atalaia.reversao.plano / resumo,
 * atalaia.avisos.anterior / maior / sugerir / montar / resumo / confirmacoes,
 * atalaia.pedido.montar, atalaia.perfil.calcular / avisos.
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
 * Perfil do usuário (bloco Usuário e pontuação)
 * ================================================================== */

var UNIDADES = { second: 1e3, minute: 6e4, hour: 36e5, day: 864e5, week: 7 * 864e5, month: 30 * 864e5, year: 365 * 864e5 };

/**
 * Duração pedida de um bloqueio do registro (ms; Infinity se indefinido ou desconhecido):
 * pela expiração gravada nos detalhes ou pelo texto da duração ("31 hours").
 */
function duracaoPedida( e ) {
	var p = e.params || {},
		ini = Date.parse( e.timestamp ),
		fim = p.expiry ? Date.parse( p.expiry ) : NaN,
		m = String( p.duration || '' ).trim().toLowerCase().match( /^(\d+(?:\.\d+)?)\s*(second|minute|hour|day|week|month|year)s?$/ );

	if ( !isNaN( fim ) && !isNaN( ini ) ) {
		return fim - ini;
	}
	return m ? parseFloat( m[ 1 ] ) * UNIDADES[ m[ 2 ] ] : Infinity;
}

/**
 * Quanto um bloqueio durou de fato: a duração pedida ou, se foi desfeito antes, até o
 * desbloqueio (o primeiro depois dele e antes do bloqueio seguinte).
 * @param {Object} e Bloqueio do registro
 * @param {Object[]} log Registro de bloqueios do usuário, do mais novo para o mais antigo
 * @return {number} ms
 */
function duracaoEfetiva( e, log ) {
	var ini = Date.parse( e.timestamp ),
		dur = duracaoPedida( e ),
		seguintes = log.filter( function ( x ) {
			return Date.parse( x.timestamp ) > ini;
		} ).sort( function ( a, b ) {
			return Date.parse( a.timestamp ) - Date.parse( b.timestamp );
		} ),
		i;

	for ( i = 0; i < seguintes.length; i++ ) {
		if ( seguintes[ i ].action === 'block' ) {
			break;
		}
		if ( seguintes[ i ].action === 'unblock' ) {
			return Math.min( dur, Date.parse( seguintes[ i ].timestamp ) - ini );
		}
	}
	return dur;
}

/**
 * Resume os dados de um usuário para o bloco Usuário e para a pontuação.
 * @param {Object} d { blocks, logevents, usercontribs, abuselog, users, globaluserinfo, globalblocks }
 * @param {number} agora
 * @return {Object} { bloqueado, bloqueioAtual, bloqueios, ultimoBloqueio, revertidas,
 *   contribuicoes, contadas, filtros, filtrosLista, info }
 */
function calcularPerfil( d, agora ) {
	var log = ( d.logevents || [] ).filter( function ( e ) {
			return e.type === 'block';
		} ),
		minimo = ( ( atalaia.config.pontuacao || {} ).bloqueioMinimo || 0 ) * 6e4,
		// Bloqueios que duraram menos que o mínimo (1 hora), pela duração ou porque foram
		// desfeitos logo, não contam: costumam ser erros corrigidos
		bloqueiosFeitos = log.filter( function ( e ) {
			return e.action === 'block' && duracaoEfetiva( e, log ) >= minimo;
		} ),
		contribs = d.usercontribs || [],
		revertidas = contribs.filter( function ( c ) {
			return ( c.tags || [] ).indexOf( 'mw-reverted' ) !== -1;
		} ).length,
		desde = agora - 30 * DIA,
		filtros = ( d.abuselog || [] ).filter( function ( a ) {
			return Date.parse( a.timestamp ) >= desde;
		} ),
		u = ( d.users || [] )[ 0 ] || null,
		atual = ( d.blocks || [] )[ 0 ] || null,
		gui = d.globaluserinfo || {},
		esta = mw.config.get( 'wgDBname' ),
		outras = ( gui.merged || [] ).filter( function ( w ) {
			return w.blocked && w.wiki !== esta;
		} ).map( function ( w ) {
			return { wiki: w.wiki, url: w.url || '', expiry: w.blocked.expiry || '', motivo: w.blocked.reason || '' };
		} );

	return {
		bloqueado: !!atual,
		bloqueioAtual: atual,
		bloqueios: bloqueiosFeitos.length,
		// Datas (ms) dos bloqueios anteriores, para a pontuação pela idade; o em vigor fica fora
		datasBloqueios: bloqueiosFeitos.filter( function ( e ) {
			return !atual || e.timestamp !== atual.timestamp;
		} ).map( function ( e ) {
			return Date.parse( e.timestamp );
		} ).filter( function ( t ) {
			return !isNaN( t );
		} ),
		ultimoBloqueio: bloqueiosFeitos[ 0 ] || null,
		registroBloqueios: log.slice( 0, 5 ),
		revertidas: contribs.length >= 5 ? revertidas / contribs.length : 0,
		contadas: contribs.length,
		numRevertidas: revertidas,
		contribuicoes: contribs,
		filtros: filtros.length,
		filtrosLista: filtros.slice( 0, 5 ),
		// Fora desta wiki: conta travada globalmente, bloqueios globais e bloqueios em outras wikis
		travada: gui.locked !== undefined && gui.locked !== false,
		bloqueiosGlobais: d.globalblocks || [],
		outrasWikis: outras,
		info: u && !u.missing && !u.invalid ? {
			editcount: typeof u.editcount === 'number' ? u.editcount : null,
			registration: u.registration || null,
			groups: u.groups || [],
			gender: u.gender || null
		} : null
	};
}

/**
 * Avisos recebidos na janela, um por mudança na discussão (para a lista do bloco Usuário).
 * @return {Array} [ { aviso, nivel, horario, por } ], do mais novo para o mais antigo
 */
function avisosRecebidos( revisoes, agora, dias ) {
	var res = [],
		desde = agora - dias * DIA;

	( revisoes || [] ).forEach( function ( r ) {
		var h = Date.parse( r.timestamp );

		if ( isNaN( h ) || h < desde ) {
			return;
		}
		atalaia.catalogo.avisos.some( function ( a ) {
			var p = anterior( a, [ r ], '', agora, dias );

			if ( p ) {
				res.push( { aviso: a, nivel: a.levels ? p.nivel : null, horario: h, por: r.user || '' } );
				return true;
			}
			return false;
		} );
	} );
	return res;
}

atalaia.perfil = { calcular: calcularPerfil, avisos: avisosRecebidos, duracaoEfetiva: duracaoEfetiva };

/* ================================================================== *
 * Operações (rede)
 * ================================================================== */

/** Níveis de aviso já conhecidos por usuário: { usuario: { nivel, aviso, horario } } */
atalaia.niveis = {};
/** Perfis já carregados: { usuario: perfil } */
atalaia.perfis = {};

/** Avisa o histórico da sessão (bloco Sessão) do que foi gravado */
function feito( registro ) {
	mw.hook( 'atalaia.feito' ).fire( $.extend( { horario: Date.now() }, registro ) );
}

/** Revisão gravada a partir da resposta da API (edit, rollback) */
function novaRevisao( r ) {
	return ( r && r.edit && r.edit.newrevid ) || ( r && r.rollback && r.rollback.revid ) || null;
}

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
 * Bloqueios (atual e anteriores), últimas 50 contribuições, filtro de abusos (30 dias)
 * e dados da conta, com cache. O resultado também entra na pontuação das próximas
 * edições do usuário (atalaia.perfis).
 */
function perfil( usuario ) {
	return atalaia.memo( 'perfil:' + usuario, function () {
		var conta = !atalaia.ehIP( usuario ),
			principal = atalaia.api.get( $.extend( {
				action: 'query',
				list: 'blocks|logevents|usercontribs' + ( conta ? '|users' : '' ),
				bkusers: usuario,
				bkprop: 'id|by|timestamp|expiry|reason|flags',
				letype: 'block',
				letitle: ( mw.config.get( 'wgFormattedNamespaces' ) || {} )[ 2 ] + ':' + usuario,
				leprop: 'type|user|timestamp|comment|details',
				lelimit: 20,
				ucuser: usuario,
				ucprop: 'ids|title|timestamp|tags|sizediff|comment',
				uclimit: 50
			}, conta ? { ususers: usuario, usprop: 'editcount|registration|groups|gender' } : {} ) ),
			// O registro do filtro de abusos fica à parte: sem permissão, o resto continua
			filtros = atalaia.api.get( {
				action: 'query',
				list: 'abuselog',
				afluser: usuario,
				afllimit: 50,
				aflprop: 'ids|filter|timestamp|title|action|result'
			} ).then( function ( d ) {
				return ( d.query && d.query.abuselog ) || [];
			}, function () {
				return $.Deferred().resolve( [] ).promise();
			} );

		return $.when( principal, filtros, global( usuario, conta ) ).then( function ( a, abuselog, g ) {
			var q = ( ( a && a[ 0 ] ) || a || {} ).query || {},
				p = calcularPerfil( {
					blocks: q.blocks,
					logevents: q.logevents,
					usercontribs: q.usercontribs,
					users: q.users,
					abuselog: abuselog,
					globaluserinfo: g.info,
					globalblocks: g.bloqueios
				}, Date.now() );

			atalaia.perfis[ usuario ] = p;
			return p;
		} );
	} );
}

/**
 * Fora desta wiki: conta global (travada? bloqueada em quais wikis?) e bloqueios
 * globais. Cada consulta falha sozinha, sem derrubar o resto do perfil.
 * @return {jQuery.Promise} resolve com { info, bloqueios }
 */
function global( usuario, conta ) {
	function suave( p ) {
		return p.then( null, function () {
			return $.Deferred().resolve( null ).promise();
		} );
	}
	return $.when(
		conta ? suave( atalaia.api.get( { action: 'query', meta: 'globaluserinfo', guiuser: usuario, guiprop: 'merged' } ) ) : null,
		suave( atalaia.api.get( $.extend( { action: 'query', list: 'globalblocks', bgprop: 'target|by|expiry|reason|timestamp' },
			conta ? { bgtargets: usuario } : { bgip: usuario } ) ) )
	).then( function ( a, b ) {
		var gi = a && ( ( a[ 0 ] || a ).query || {} ).globaluserinfo,
			gb = b && ( ( b[ 0 ] || b ).query || {} ).globalblocks;

		return { info: gi && !gi.missing ? gi : null, bloqueios: gb || [] };
	} );
}

/**
 * Histórico atual da página (para conferir a edição antes de mostrá-la e para o
 * bloco Página). Sem cache longo: cada abertura consulta de novo.
 */
function historicoPagina( titulo ) {
	return atalaia.api.get( {
		action: 'query',
		titles: titulo,
		prop: 'revisions|info',
		rvprop: 'ids|user|timestamp|size|comment|tags',
		rvlimit: 50,
		inprop: 'protection|watchers'
	} ).then( function ( d ) {
		var p = ( ( d.query && d.query.pages ) || [] )[ 0 ] || {};

		return { pagina: p, revs: p.missing ? [] : ( p.revisions || [] ) };
	} );
}

/**
 * Reverte as edições do usuário do item.
 * @param {Object} item
 * @param {string} modo 'vandalismo' | 'normal' | 'bf' | 'aviso' (com o motivo = rótulo do aviso)
 * @param {string} [motivo]
 * @param {boolean} [rapida] Usar a reversão rápida (rollback), se houver o direito
 * @return {jQuery.Promise} resolve com o plano
 */
function reverter( item, modo, motivo, rapida ) {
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
			rollback = ( modo === 'vandalismo' || rapida ) && atalaia.can( 'rollback' ),
			tpl = modo === 'bf' ? cfg.agfSummary : modo === 'vandalismo' ? cfg.vandalSummary :
				modo === 'aviso' ? cfg.warnSummary : cfg.summary,
			resumo;

		if ( !p.ok ) {
			return $.Deferred().reject( 'atalaia-reversao', { error: { info: p.motivo } } ).promise();
		}
		resumo = resumoReversao( tpl, p.boa.user, item.usuario, p.boa.revid, motivo );

		function registrar( r ) {
			feito( { tipo: 'reversao', titulo: item.pagina, usuario: item.usuario, revid: novaRevisao( r ), contagem: p.contagem } );
			return p;
		}
		if ( rollback ) {
			return atalaia.post( {
				action: 'rollback',
				title: item.pagina,
				user: item.usuario,
				summary: resumo,
				watchlist: atalaia.config.watchlist
			}, 'rollback' ).then( registrar );
		}
		return atalaia.post( {
			action: 'edit',
			title: item.pagina,
			undo: p.ultima.revid,
			undoafter: p.boa.revid,
			summary: resumo,
			nocreate: true,
			watchlist: atalaia.config.watchlist
		} ).then( function ( r ) {
			p.patrulhar = cfg.patrol;
			return registrar( r );
		} );
	} );
}

/** Marca como patrulhadas as versões do item (precisa do direito patrol) */
function patrulhar( item ) {
	var revids = ( item.revids && item.revids.length ? item.revids : [ item.revid ] ).filter( Boolean );

	if ( !atalaia.can( 'patrol' ) || !revids.length ) {
		return $.Deferred().resolve( 0 ).promise();
	}
	return $.when.apply( $, revids.map( function ( revid ) {
		return atalaia.api.postWithToken( 'patrol', { action: 'patrol', revid: revid } ).then( null, function () {
			return $.Deferred().resolve().promise(); // já patrulhada etc.
		} );
	} ) ).then( function () {
		item.patrulhada = true;
		feito( { tipo: 'patrulha', titulo: item.pagina, usuario: item.usuario } );
		return revids.length;
	} );
}

/**
 * Envia um aviso à discussão do usuário. No primeiro aviso (nível 1, discussão ainda
 * inexistente), as boas-vindas ({{subst:bv}}) vão junto, como pede WP:AU.
 */
function enviarAviso( usuario, aviso, nivel, pagina, disc ) {
	var texto = montar( aviso, nivel, { pagina: pagina || '' }, { marca: cfgAvisos().marca } ),
		comBoasVindas = cfgAvisos().boasVindas && aviso.welcome !== false && ( !aviso.levels || nivel === 1 ) &&
			!!disc && !disc.existe,
		resumo = resumoAviso( aviso, nivel );

	if ( comBoasVindas ) {
		texto = '{{subst:' + atalaia.catalogo.boasVindas[ atalaia.ehIP( usuario ) ? 'ip' : 'usuario' ] + '}}\n\n' + texto;
		resumo = 'Bem-vindo + ' + resumo;
	}
	return atalaia.post( {
		action: 'edit',
		title: atalaia.discussao( usuario ),
		appendtext: ( disc && disc.existe ? '\n\n' : '' ) + texto,
		summary: resumo,
		watchlist: atalaia.config.watchlist
	} ).then( function ( r ) {
		atalaia.esquecer( 'disc:' + usuario );
		atalaia.niveis[ usuario ] = { nivel: aviso.levels ? Math.max( nivel, ( atalaia.niveis[ usuario ] || {} ).nivel || 0 ) :
			( atalaia.niveis[ usuario ] || {} ).nivel || 0, aviso: aviso, horario: Date.now() };
		feito( { tipo: 'aviso', titulo: atalaia.discussao( usuario ), usuario: usuario, revid: novaRevisao( r ),
			detalhe: aviso.label + ( aviso.levels ? ' · ' + nivel : '' ) } );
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
		} ).then( function ( r ) {
			feito( { tipo: 'pedido', titulo: pagina, usuario: usuario, revid: novaRevisao( r ) } );
			return r;
		} );
	} );
}

function agradecer( item ) {
	return atalaia.post( { action: 'thank', rev: item.revid, source: 'atalaia' } ).then( function ( r ) {
		feito( { tipo: 'agradecimento', titulo: item.pagina, usuario: item.usuario } );
		return r;
	} );
}

/** Boas-vindas numa discussão que ainda não existe */
function boasVindas( usuario ) {
	return atalaia.post( {
		action: 'edit',
		title: atalaia.discussao( usuario ),
		appendtext: '{{subst:' + atalaia.catalogo.boasVindas[ atalaia.ehIP( usuario ) ? 'ip' : 'usuario' ] + '}}',
		summary: 'Mensagem de boas-vindas a novo usuário',
		createonly: true,
		watchlist: atalaia.config.watchlist
	} ).then( function ( r ) {
		atalaia.esquecer( 'disc:' + usuario );
		feito( { tipo: 'boas-vindas', titulo: atalaia.discussao( usuario ), usuario: usuario, revid: novaRevisao( r ) } );
		return r;
	} );
}

/**
 * Bloqueia e, se pedido, notifica na discussão com a mesma série do aviso
 * ({{subst:Aviso-vandalismo|b|página|tempo=…}}).
 * @param {Object} o { usuario, expiry, rotulo (duração legível), motivo, nocreate, autoblock,
 *   notificar: boolean, serie: item do catálogo, pagina }
 */
function bloquear( o ) {
	return atalaia.post( {
		action: 'block',
		user: o.usuario,
		expiry: o.expiry,
		reason: o.motivo,
		nocreate: o.nocreate ? true : undefined,
		autoblock: o.autoblock ? true : undefined,
		allowusertalk: true
	} ).then( function ( r ) {
		feito( { tipo: 'bloqueio', titulo: 'Special:Contributions/' + o.usuario, usuario: o.usuario, detalhe: o.rotulo } );
		atalaia.esquecer( 'perfil:' + o.usuario );
		if ( !o.notificar ) {
			return r;
		}
		return atalaia.post( {
			action: 'edit',
			title: atalaia.discussao( o.usuario ),
			appendtext: '\n\n{{subst:' + preencher( ( o.serie && o.serie.bloqueio ? o.serie.levels[ 1 ].split( '|' )[ 0 ] :
				'Aviso-vandalismo' ) + '|b|$pagina|tempo=$tempo', { pagina: o.pagina || '', tempo: o.rotulo } ) + '}} ~~' + '~~',
			summary: 'Notificação de bloqueio',
			watchlist: atalaia.config.watchlist
		} ).then( function ( r2 ) {
			feito( { tipo: 'aviso', titulo: atalaia.discussao( o.usuario ), usuario: o.usuario, revid: novaRevisao( r2 ),
				detalhe: atalaia.msg( 'acoes-notificacao-bloqueio' ) } );
			return r2;
		} );
	} );
}

/** Desfaz uma edição gravada pelo Atalaia (histórico da sessão) */
function desfazer( registro ) {
	return atalaia.post( {
		action: 'edit',
		title: registro.titulo,
		undo: registro.revid,
		summary: atalaia.msg( 'acoes-resumo-desfazer' ),
		nocreate: true,
		watchlist: atalaia.config.watchlist
	} ).then( function ( r ) {
		feito( { tipo: 'desfeito', titulo: registro.titulo, usuario: registro.usuario, revid: novaRevisao( r ) } );
		return r;
	} );
}

atalaia.operacoes = {
	discussao: discussao,
	perfil: perfil,
	historicoPagina: historicoPagina,
	reverter: reverter,
	patrulhar: patrulhar,
	enviarAviso: enviarAviso,
	notificarVandalismo: notificarVandalismo,
	agradecer: agradecer,
	boasVindas: boasVindas,
	bloquear: bloquear,
	desfazer: desfazer
};

/* ================================================================== *
 * Diálogos
 * ================================================================== */

function linha( rotulo, $controle ) {
	return $( '<label class="atalaia-linha"></label>' ).append( $( '<span></span>' ).text( rotulo ), $controle );
}

/** Pergunta um texto (motivo); done( texto ) */
function perguntar( titulo, rotulo, valor, obrigatorio, feitoFn ) {
	var $campo = $( '<input type="text" class="atalaia-campo">' ).val( valor || '' ),
		$dlg;

	function ok() {
		var v = $campo.val().trim();

		if ( obrigatorio && !v ) {
			$campo.addClass( 'ui-state-error' );
			return;
		}
		atalaia.fechar( $dlg );
		feitoFn( v );
	}
	$campo.on( 'keydown', function ( e ) {
		if ( e.key === 'Enter' ) {
			ok();
		}
	} );
	$dlg = atalaia.dialogo( {
		title: titulo,
		width: 480,
		content: linha( rotulo, $campo ),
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

/** <select> com os avisos agrupados como em WP:AU */
function seletorAvisos( filtro ) {
	var $s = $( '<select class="atalaia-campo"></select>' );

	atalaia.catalogo.GRUPOS.forEach( function ( g ) {
		var itens = atalaia.catalogo.avisos.filter( function ( a ) {
			return a.grupo === g && ( !filtro || filtro( a ) );
		} );

		if ( itens.length ) {
			$( '<optgroup></optgroup>' ).attr( 'label', g ).append( itens.map( function ( a ) {
				return $( '<option></option>' ).val( a.id ).text( a.label + ( a.levels ? '' : ' ' + atalaia.msg( 'acoes-nivel-unico' ) ) )
					.attr( 'title', a.title || '' );
			} ) ).appendTo( $s );
		}
	} );
	return $s;
}

/** Usuário com direito de bloquear e limites de reversor (sem ser administrador) */
function limitesBloqueio() {
	return ( mw.config.get( 'wgUserGroups' ) || [] ).indexOf( 'sysop' ) === -1;
}

/**
 * Diálogo de bloqueio (sem o Ronda). Para quem tem o direito "block" sem ser
 * administrador (reversores), os mesmos limites do Ronda e da política: só IPs e
 * contas não confirmadas, até 24 horas, por vandalismo.
 */
function dialogoBloqueio( item, app, serie ) {
	var limitado = limitesBloqueio(),
		usuario = item.usuario,
		conta = !item.anonimo && !item.temporario,
		info = item.info || ( atalaia.perfis[ usuario ] || {} ).info,
		confirmado = conta && info && ( info.groups || [] ).some( function ( g ) {
			return g === 'autoconfirmed' || g === 'confirmed';
		} ),
		duracoes = limitado ? [ [ '1 hour', '1 hora' ], [ '2 hours', '2 horas' ], [ '6 hours', '6 horas' ], [ '12 hours', '12 horas' ], [ '24 hours', '24 horas' ] ] :
			[ [ '31 hours', '31 horas' ], [ '3 days', '3 dias' ], [ '1 week', '1 semana' ], [ '2 weeks', '2 semanas' ], [ '1 month', '1 mês' ],
				[ '3 months', '3 meses' ] ].concat( conta ? [ [ 'infinite', 'indefinidamente' ] ] : [] ),
		$dur = $( '<select class="atalaia-campo"></select>' ).append( duracoes.map( function ( d ) {
			return $( '<option></option>' ).val( d[ 0 ] ).text( d[ 1 ] );
		} ) ),
		$motivo = $( '<input type="text" class="atalaia-campo">' ).val( '[[WP:VANDAL|Vandalismo]]' ).prop( 'readonly', limitado ),
		$nocreate = $( '<input type="checkbox">' ).prop( 'checked', true ),
		$autoblock = $( '<input type="checkbox">' ).prop( 'checked', conta ),
		$notificar = $( '<input type="checkbox">' ).prop( 'checked', true ),
		$dlg;

	if ( !atalaia.can( 'block' ) ) {
		dialogoNotificar( item, app );
		return null;
	}
	if ( limitado && confirmado ) {
		atalaia.avisar( atalaia.msg( 'acoes-bloqueio-limite' ), 'warn' );
		dialogoNotificar( item, app );
		return null;
	}
	$dur.val( limitado ? '24 hours' : ( conta ? '1 week' : '31 hours' ) );

	function vai() {
		atalaia.fechar( $dlg );
		app.status( item, '', atalaia.msg( 'acoes-bloqueando', usuario ) );
		bloquear( {
			usuario: usuario,
			expiry: $dur.val(),
			rotulo: $dur.find( 'option:selected' ).text(),
			motivo: $motivo.val().trim(),
			nocreate: $nocreate.prop( 'checked' ),
			autoblock: $autoblock.prop( 'checked' ),
			notificar: $notificar.prop( 'checked' ),
			serie: serie,
			pagina: item.pagina
		} ).then( function () {
			app.status( item, 'ok', atalaia.msg( 'acoes-bloqueado', usuario, $dur.find( 'option:selected' ).text() ) );
			app.depois( item, 'bloquear' );
		}, function ( c, d ) {
			app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
		} );
	}

	$dlg = atalaia.dialogo( {
		title: atalaia.msg( 'acoes-bloquear-titulo', usuario ),
		width: 480,
		content: [
			limitado ? $( '<p class="atalaia-dica"></p>' ).text( atalaia.msg( 'acoes-bloqueio-reversor' ) ) : null,
			linha( atalaia.msg( 'acoes-duracao' ), $dur ),
			linha( atalaia.msg( 'acoes-motivo-bloqueio' ), $motivo ),
			$( '<label class="atalaia-check"></label>' ).append( $nocreate, document.createTextNode( atalaia.msg( 'acoes-impedir-contas' ) ) ),
			conta ? $( '<label class="atalaia-check"></label>' ).append( $autoblock, document.createTextNode( atalaia.msg( 'acoes-autobloqueio' ) ) ) : null,
			$( '<label class="atalaia-check"></label>' ).append( $notificar, document.createTextNode( atalaia.msg( 'acoes-notificar-bloqueio' ) ) )
		],
		buttons: [
			{ text: atalaia.msg( 'acoes-bloquear' ), 'class': 'ui-priority-primary ui-button-red', click: vai },
			{ text: atalaia.msg( 'core-cancelar' ), click: function () {
				atalaia.fechar( $dlg );
			} }
		]
	} );
	return $dlg;
}

/** Bloquear: o módulo do Ronda, se ele estiver instalado; senão, o diálogo do Atalaia */
function abrirBloqueio( item, app, serie ) {
	if ( atalaia.ronda && atalaia.ronda.abrirModulo && atalaia.ronda.abrirModulo( item, 'bloqueio' ) ) {
		return;
	}
	dialogoBloqueio( item, app, serie );
}

/**
 * Sugestão de bloqueio: o usuário já recebeu o último aviso (nível 3). Oferece
 * bloquear (com o direito), notificar vandalismo ou avisar mesmo assim.
 * @param {Function} [avisarMesmoAssim]
 */
function sugerirBloqueio( item, app, serie, avisarMesmoAssim ) {
	var podeBloquear = atalaia.can( 'block' ),
		botoes = [],
		$dlg;

	if ( podeBloquear ) {
		botoes.push( { text: atalaia.msg( 'acoes-bloquear' ), 'class': 'ui-priority-primary ui-button-red', click: function () {
			atalaia.fechar( $dlg );
			abrirBloqueio( item, app, serie );
		} } );
	}
	botoes.push( { text: atalaia.msg( 'acao-notificar' ), 'class': podeBloquear ? '' : 'ui-priority-primary ui-button-blue', click: function () {
		atalaia.fechar( $dlg );
		dialogoNotificar( item, app );
	} } );
	if ( avisarMesmoAssim ) {
		botoes.push( { text: atalaia.msg( 'acoes-avisar-mesmo-assim' ), click: function () {
			atalaia.fechar( $dlg );
			avisarMesmoAssim();
		} } );
	}
	botoes.push( { text: atalaia.msg( 'core-cancelar' ), click: function () {
		atalaia.fechar( $dlg );
	} } );
	app.status( item, 'aviso', atalaia.msg( 'acoes-ja-tem-nivel-3' ) );
	$dlg = atalaia.dialogo( {
		title: atalaia.msg( 'acoes-sugestao-bloqueio-titulo', item.usuario ),
		width: 500,
		content: [
			$( '<p></p>' ).text( atalaia.msg( 'acoes-sugestao-bloqueio' ) ),
			$( '<p class="atalaia-dica"></p>' ).text( atalaia.msg( podeBloquear ? 'acoes-sugestao-pode' : 'acoes-sugestao-nao-pode' ) )
		],
		buttons: botoes
	} );
	return $dlg;
}

/** O usuário já tem o nível 3 (em qualquer série) dentro da janela? */
function jaTemNivel3( disc ) {
	return maior( disc.revisoes, disc.texto, Date.now(), cfgAvisos().janela ).nivel >= 3;
}

/**
 * Diálogo do Avisar do Atalaia: escolhe o aviso (agrupado como em WP:AU) e o nível
 * (o sugerido vem marcado). Se o usuário já recebeu o último aviso, sugere o bloqueio.
 */
function dialogoAviso( item, app, pre ) {
	var usuario = item.usuario,
		$aviso = seletorAvisos( function ( a ) {
			return a.ip === undefined || a.ip === !!( item.anonimo || item.temporario );
		} ),
		$nivel = $( '<select class="atalaia-campo"></select>' ),
		$pagina = $( '<input type="text" class="atalaia-campo">' ).val( item.pagina ),
		$info = $( '<p class="atalaia-dica"></p>' ),
		$dlg, disc = null;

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
			app.status( item, '', atalaia.msg( 'acoes-avisando', usuario ) );
			enviarAviso( usuario, a, nivel, $pagina.val().trim(), disc ).then( function () {
				app.status( item, 'ok', atalaia.msg( 'acoes-avisado', usuario, a.label ) );
				app.depois( item, 'avisar' );
			}, function ( c, d ) {
				app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
			} );
		}

		function confirmarEVai() {
			if ( alertas.length && cfgAvisos().confirmar ) {
				confirmar( atalaia.msg( 'acoes-confirmar' ), alertas, atalaia.msg( 'acoes-avisar-mesmo-assim' ), vai );
			} else {
				vai();
			}
		}

		atalaia.fechar( $dlg );
		if ( disc && cfgAvisos().sugerirBloqueio && jaTemNivel3( disc ) ) {
			sugerirBloqueio( item, app, a, confirmarEVai );
			return;
		}
		confirmarEVai();
	}

	$aviso.on( 'change', atualizar );
	$dlg = atalaia.dialogo( {
		title: atalaia.msg( 'acoes-avisar-titulo', usuario ),
		width: 500,
		content: [
			linha( atalaia.msg( 'acoes-aviso' ), $aviso ),
			linha( atalaia.msg( 'acoes-nivel-rotulo' ), $nivel ),
			linha( atalaia.msg( 'acoes-pagina' ), $pagina ),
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
 * Aviso automático, no nível sugerido, depois de uma reversão. Se o usuário já tem
 * o último aviso, sugere o bloqueio (ou a notificação) em vez de avisar de novo.
 * @param {Object} aviso Item do catálogo
 */
function avisarDepois( item, app, aviso ) {
	return discussao( item.usuario, true ).then( function ( disc ) {
		var prev = anterior( aviso, disc.revisoes, disc.texto, Date.now(), cfgAvisos().janela ),
			s = sugerir( prev ),
			nivel = aviso.levels ? s.nivel : null;

		if ( s.notificar || ( cfgAvisos().sugerirBloqueio && jaTemNivel3( disc ) ) ) {
			if ( cfgAvisos().sugerirBloqueio ) {
				sugerirBloqueio( item, app, aviso, null );
			} else {
				app.status( item, 'aviso', atalaia.msg( 'acoes-ja-tem-nivel-3' ) );
				dialogoNotificar( item, app );
			}
			return;
		}
		if ( confirmacoes( aviso, disc, Date.now() ).length ) {
			app.status( item, 'aviso', atalaia.msg( 'acoes-aviso-pulado' ) );
			app.depois( item, 'reverter' );
			return;
		}
		return enviarAviso( item.usuario, aviso, nivel, item.pagina, disc ).then( function () {
			app.status( item, 'ok', nivel ? atalaia.msg( 'acoes-revertido-e-avisado', nivel ) : atalaia.msg( 'acoes-revertido-e-avisado-unico', aviso.label ) );
			app.depois( item, 'reverter-avisar' );
		} );
	} ).then( null, function ( c, d ) {
		app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
	} );
}

/* ---------------- Confirmação ao reverter contas de confiança ---------------- */

/** Grupos que pedem confirmação antes de reverter, conforme quem patrulha */
function gruposConfirmar() {
	var c = atalaia.config.revert,
		admin = ( mw.config.get( 'wgUserGroups' ) || [] ).indexOf( 'sysop' ) !== -1;

	return ( admin ? c.confirmarGruposAdmin : c.confirmarGrupos ) || [];
}

/** Nome legível de um grupo ("administrador(a)"), ou o próprio id */
function nomeGrupo( g ) {
	var k = 'grupo-' + g;

	return atalaia.messages[ k ] ? atalaia.msg( k ) : g;
}

/**
 * Chama fn() já, ou depois de confirmar, se o usuário do item for de um dos grupos de
 * confiança (autorrevisores, reversores e administradores; para administradores,
 * só outros administradores). Sem os dados da conta, busca; se falhar, não pergunta.
 */
function confirmarReversao( item, fn ) {
	var lista = gruposConfirmar(),
		dados;

	if ( !lista.length || item.anonimo || item.temporario ) {
		fn();
		return;
	}
	dados = item.info ? $.Deferred().resolve( item.info ).promise() :
		atalaia.fila.usuarios( [ item.usuario ] ).then( function ( m ) {
			return m[ item.usuario ];
		}, function () {
			return $.Deferred().resolve( null ).promise();
		} );
	dados.then( function ( info ) {
		var grupos = ( info && info.groups ) || [],
			achados = lista.filter( function ( g ) {
				return grupos.indexOf( g ) !== -1;
			} ),
			$dlg;

		if ( !achados.length ) {
			fn();
			return;
		}
		$dlg = atalaia.dialogo( {
			title: atalaia.msg( 'acoes-confirmar-reversao-titulo' ),
			width: 440,
			content: $( '<p class="atalaia-confirmar-reversao"></p>' ).text( atalaia.msg( 'acoes-confirmar-reversao',
				item.usuario, achados.map( nomeGrupo ).join( atalaia.msg( 'grupo-ou' ) ) ) ),
			buttons: [
				{ text: atalaia.msg( 'acoes-confirmar-reverter' ), 'class': 'ui-priority-primary ui-button-red', click: function () {
					atalaia.fechar( $dlg );
					fn();
				} },
				{ text: atalaia.msg( 'core-cancelar' ), click: function () {
					atalaia.fechar( $dlg );
				} }
			]
		} );
	} );
}

/* ---------------- Sugestão de proteção ---------------- */

/** É uma edição que reverteu outra (pelas etiquetas do MediaWiki)? */
function ehReversao( r ) {
	return ( r.tags || [] ).some( function ( t ) {
		return t === 'mw-rollback' || t === 'mw-undo' || t === 'mw-manual-revert';
	} );
}

/**
 * Reversões no histórico da página nas últimas `horas`.
 * @param {Object[]} revs Revisões (mais nova primeiro), com timestamp e tags
 * @param {number} agora ms
 * @param {number} horas
 * @return {number}
 */
function reversoesRecentes( revs, agora, horas ) {
	var limite = agora - horas * 3600000;

	return ( revs || [] ).filter( function ( r ) {
		return Date.parse( r.timestamp ) >= limite && ehReversao( r );
	} ).length;
}

/** A página tem proteção contra edição? */
function protegida( pagina ) {
	return ( ( pagina && pagina.protection ) || [] ).some( function ( p ) {
		return p.type === 'edit' && p.level;
	} );
}

/**
 * Depois de uma reversão: se a página chegou ao limite de reversões recentes e não está
 * protegida, avisa com o atalho para o pedido de proteção (ou para proteger, se for
 * administrador). O histórico conhecido é de antes da sua reversão, que conta a mais.
 */
function sugerirProtecao( item ) {
	var c = atalaia.config.protecao || {},
		h = item.historicoPagina,
		n, admin, $msg;

	if ( !c.reversoes || !h || protegida( h.pagina ) || item.protecaoSugerida ) {
		return false;
	}
	n = reversoesRecentes( h.revs, Date.now(), c.horas || 24 ) + 1;
	if ( n < c.reversoes ) {
		return false;
	}
	item.protecaoSugerida = true;
	admin = ( mw.config.get( 'wgUserGroups' ) || [] ).indexOf( 'sysop' ) !== -1;
	$msg = $( '<div class="atalaia-sugestao-protecao"></div>' ).append(
		$( '<p></p>' ).text( atalaia.msg( 'protecao-sugerida', item.pagina, n, c.horas || 24 ) ),
		$( '<a target="_blank" rel="noopener"></a>' )
			.attr( 'href', admin ? mw.util.getUrl( item.pagina, { action: 'protect' } ) : mw.util.getUrl( c.pedidos ) )
			.text( atalaia.msg( admin ? 'protecao-proteger' : 'protecao-pedir' ) )
	);
	mw.notify( $msg, { title: atalaia.msg( 'core-nome' ), type: 'warn', autoHide: false, tag: 'atalaia-protecao' } );
	return true;
}

atalaia.protecao = {
	reversoesRecentes: reversoesRecentes,
	protegida: protegida,
	sugerir: sugerirProtecao
};

/** Reverte e, conforme o modo, avisa */
function acaoReverter( modo ) {
	return function ( item, app ) {
		function vai( motivo ) {
			app.status( item, '', atalaia.msg( 'acoes-revertendo' ) );
			reverter( item, modo, motivo ).then( function ( p ) {
				var depois = cfgAvisos().aposVandalismo;

				app.status( item, 'ok', atalaia.msg( 'acoes-revertido', p.contagem ) );
				item.revertido = true;
				sugerirProtecao( item );
				if ( p.patrulhar && item.patrulhada === false ) {
					patrulhar( item );
				}
				if ( modo !== 'vandalismo' || depois === 'nunca' ) {
					app.depois( item, 'reverter' );
				} else if ( depois === 'perguntar' || ( atalaia.ronda && atalaia.ronda.usarAvisar() ) ) {
					abrirAviso( item, app, 'vandalismo' );
				} else {
					avisarDepois( item, app, atalaia.avisos.item( 'vandalismo' ) );
				}
			}, function ( c, d ) {
				app.status( item, 'erro', atalaia.msg( 'acoes-nao-revertido', atalaia.erro( c, d ) ) );
			} );
		}

		confirmarReversao( item, function () {
			if ( modo === 'bf' ) {
				perguntar( atalaia.msg( 'acoes-bf-titulo' ), atalaia.msg( 'acoes-motivo' ), '', false, vai );
			} else {
				vai( '' );
			}
		} );
	};
}

/**
 * Reverter e avisar com um aviso escolhido (menu da barra): reverte (reversão rápida
 * nos avisos de má-fé evidente) e avisa no nível sugerido.
 */
function reverterEAvisar( item, app, aviso ) {
	app.status( item, '', atalaia.msg( 'acoes-revertendo' ) );
	reverter( item, aviso.id === 'vandalismo' ? 'vandalismo' : 'aviso', aviso.label.toLowerCase(), !!aviso.rollback ).then( function ( p ) {
		item.revertido = true;
		sugerirProtecao( item );
		if ( p.patrulhar && item.patrulhada === false ) {
			patrulhar( item );
		}
		if ( atalaia.ronda && atalaia.ronda.usarAvisar() ) {
			app.status( item, 'ok', atalaia.msg( 'acoes-revertido', p.contagem ) );
			abrirAviso( item, app, aviso.id );
			return;
		}
		avisarDepois( item, app, aviso );
	}, function ( c, d ) {
		app.status( item, 'erro', atalaia.msg( 'acoes-nao-revertido', atalaia.erro( c, d ) ) );
	} );
}

/**
 * Menu "Reverter e avisar": os avisos marcados com "reverter" no catálogo, agrupados.
 * As teclas 1–9 escolhem os nove primeiros; Esc fecha.
 * @param {jQuery} [$ancora] Botão de onde o menu abre
 */
function menuReverterAvisar( item, app, $ancora ) {
	var avisos = atalaia.catalogo.avisos.filter( function ( a ) {
			return a.reverter && ( a.ip === undefined || a.ip === !!( item.anonimo || item.temporario ) );
		} ),
		$menu = $( '<div class="atalaia-menu" role="menu"></div>' ),
		n = 0,
		pos;

	function fechar() {
		$menu.remove();
		$( document ).off( '.atalaia-menu' );
	}
	function escolher( a ) {
		fechar();
		reverterEAvisar( item, app, a );
	}

	$( '<div class="atalaia-menu-titulo"></div>' ).text( atalaia.msg( 'acoes-menu-titulo' ) ).appendTo( $menu );
	atalaia.catalogo.GRUPOS.forEach( function ( g ) {
		var doGrupo = avisos.filter( function ( a ) {
			return a.grupo === g;
		} );

		if ( !doGrupo.length ) {
			return;
		}
		$( '<div class="atalaia-menu-grupo"></div>' ).text( g ).appendTo( $menu );
		doGrupo.forEach( function ( a ) {
			var tecla = ++n <= 9 ? String( n ) : '';

			$( '<button type="button" class="atalaia-menu-item" role="menuitem"></button>' )
				.attr( { 'data-tecla': tecla, title: a.title || '' } )
				.append( $( '<span></span>' ).text( a.label ), tecla ? $( '<kbd></kbd>' ).text( tecla ) : null )
				.on( 'click', function () {
					escolher( a );
				} ).appendTo( $menu );
		} );
	} );

	$menu.appendTo( app.$root || document.body );
	if ( $ancora && $ancora.length && $ancora[ 0 ].getBoundingClientRect ) {
		pos = $ancora[ 0 ].getBoundingClientRect();
		$menu.css( { top: pos.bottom + 6, left: Math.max( 8, Math.min( pos.left, window.innerWidth - 300 ) ) } );
	}
	setTimeout( function () {
		$( document ).on( 'mousedown.atalaia-menu', function ( e ) {
			if ( !$.contains( $menu[ 0 ], e.target ) ) {
				fechar();
			}
		} ).on( 'keydown.atalaia-menu', function ( e ) {
			var $b;

			if ( e.key === 'Escape' ) {
				e.preventDefault();
				e.stopImmediatePropagation();
				fechar();
				return;
			}
			$b = $menu.find( '[data-tecla="' + e.key + '"]' );
			if ( $b.length ) {
				e.preventDefault();
				e.stopImmediatePropagation();
				$b.trigger( 'click' );
			}
		} );
	}, 0 );
	$menu.find( '.atalaia-menu-item' ).first().trigger( 'focus' );
	return $menu;
}

/**
 * Boa edição (patrulha positiva): marca como patrulhada, agradece e, se a opção
 * estiver ligada, dá boas-vindas a contas novas sem discussão. Depois, a próxima.
 */
function aprovar( item, app ) {
	var cfg = atalaia.config.aprovar,
		passos = [];

	if ( atalaia.can( 'patrol' ) && item.patrulhada !== true ) {
		passos.push( patrulhar( item ) );
	}
	if ( cfg.agradecer && !item.anonimo && !item.temporario && item.usuario !== mw.config.get( 'wgUserName' ) ) {
		passos.push( agradecer( item ).then( null, function () {
			return $.Deferred().resolve().promise(); // agradecimento repetido etc.: segue
		} ) );
	}
	if ( cfg.boasVindas && !item.anonimo ) {
		passos.push( discussao( item.usuario ).then( function ( disc ) {
			return disc.existe ? null : boasVindas( item.usuario );
		} ) );
	}
	app.status( item, '', atalaia.msg( 'acoes-aprovando' ) );
	$.when.apply( $, passos ).then( function () {
		app.status( item, 'ok', atalaia.msg( 'acoes-aprovada' ) );
		app.depois( item, 'aprovar' );
	}, function ( c, d ) {
		app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
	} );
}

/* ================================================================== *
 * Eliminação rápida (WP:ER)
 * ================================================================== */

var MARCAS_ELIMINACAO = /\{\{\s*(?:subst:)?\s*(?:ER|ESR(?:-[^|}]*)?|Apagar\d?|Página para eliminar|Eliminação rápida)\s*[|}]/i;

/**
 * Regras de ER que valem para a página (como no Ronda): só as do domínio; num
 * redirecionamento, só R1 e R2; numa discussão, também D1 e D2.
 * @param {Object} pagina { ns, redirecionamento }
 */
function regrasER( pagina ) {
	if ( atalaia.catalogo.erProibidos.indexOf( pagina.ns ) !== -1 ) {
		return [];
	}
	return atalaia.catalogo.er.filter( function ( r ) {
		if ( pagina.redirecionamento ) {
			return !!r.redirect;
		}
		if ( r.redirect ) {
			return false;
		}
		if ( r.talk ) {
			return pagina.ns % 2 === 1;
		}
		return !r.ns || r.ns.indexOf( pagina.ns ) !== -1;
	} );
}

/** Texto seguro dentro de um parâmetro de predefinição */
function parametroSeguro( texto ) {
	return String( texto || '' ).replace( /\}\}/g, '}<nowiki/>}' ).replace( /\|/g, '{{!}}' );
}

/** {{ER|regra|3=observação|2=~~~~}}, em <noinclude> nas predefinições */
function marcaER( regra, obs, ns ) {
	var codigo = '{{ER|' + regra + ( obs && obs.trim() ? '|3=' + parametroSeguro( obs.trim() ) : '' ) + '|2=' + ASSINATURA + '}}';

	return ns === 10 ? '<noinclude>' + codigo + '</noinclude>' : codigo + '\n';
}

/** O texto já tem marca de eliminação (ER, ESR ou consenso)? */
function temEliminacao( texto ) {
	return MARCAS_ELIMINACAO.test( texto || '' );
}

/**
 * Criador da página, se puder ser avisado (os critérios do Ronda e do FastButtons):
 * não é você, a página não veio de uma moção e não é um IP que a criou há mais de 24 h.
 */
function criadorAvisavel( revs, eu, agora ) {
	var primeira = revs[ 0 ],
		criador = primeira && primeira.user;

	if ( !criador || criador === eu ||
		( revs.length === 1 && /moveu \[\[.+?\]\] para \[\[.+?\]\]/.test( primeira.comment || '' ) ) ||
		( atalaia.ehIP( criador ) && Date.parse( primeira.timestamp ) + DIA < agora ) ) {
		return null;
	}
	return criador;
}

atalaia.er = { regras: regrasER, marca: marcaER, temEliminacao: temEliminacao, criador: criadorAvisavel };

/**
 * Propõe a eliminação rápida: marca a página (se ela ainda não tem outra marca de
 * eliminação), avisa o criador e marca como patrulhada.
 * @param {Object} item
 * @param {Object} o { regra: item de atalaia.catalogo.er, obs, aviso: 'Aviso-ER' | 'Aviso-ER-novato' | '' }
 * @return {jQuery.Promise} resolve com { criador: nome avisado ou null }
 */
function proporER( item, o ) {
	return $.when(
		atalaia.api.get( { action: 'query', titles: item.pagina, prop: 'revisions', rvprop: 'content', rvslots: 'main' } ),
		atalaia.api.get( { action: 'query', titles: item.pagina, prop: 'revisions', rvprop: 'user|timestamp|comment', rvlimit: 2, rvdir: 'newer' } )
	).then( function ( a, b ) {
		var pc = ( ( a[ 0 ] || a ).query.pages || [] )[ 0 ] || {},
			ph = ( ( b[ 0 ] || b ).query.pages || [] )[ 0 ] || {},
			texto = pc.revisions ? pc.revisions[ 0 ].slots.main.content : '',
			criador = criadorAvisavel( ph.revisions || [], mw.config.get( 'wgUserName' ), Date.now() );

		if ( pc.missing ) {
			return $.Deferred().reject( 'atalaia-er', { error: { info: atalaia.msg( 'acoes-er-nao-existe' ) } } ).promise();
		}
		if ( temEliminacao( texto ) ) {
			return $.Deferred().reject( 'atalaia-er', { error: { info: atalaia.msg( 'acoes-er-ja-marcada' ) } } ).promise();
		}
		return atalaia.post( {
			action: 'edit',
			title: item.pagina,
			prependtext: marcaER( o.regra.rule, o.obs, item.ns ),
			summary: 'Eliminação rápida: proposta pela regra [[WP:' + o.regra.rule + '|' + o.regra.rule + ']]',
			nocreate: true,
			watchlist: atalaia.config.watchlist
		} ).then( function ( r ) {
			feito( { tipo: 'er', titulo: item.pagina, usuario: criador || item.usuario, revid: novaRevisao( r ), detalhe: o.regra.rule } );
			if ( !o.aviso || o.regra.noWarn || !criador ) {
				return { criador: null };
			}
			return atalaia.post( {
				action: 'edit',
				title: atalaia.discussao( criador ),
				appendtext: '\n\n{{subst:' + o.aviso + '|' + item.pagina + '|' + o.regra.rule +
					( o.obs && o.obs.trim() ? '|3=' + parametroSeguro( o.obs.trim() ) : '' ) + '}} ' + ASSINATURA,
				summary: 'Aviso sobre eliminação rápida de [[' + item.pagina + ']]',
				watchlist: atalaia.config.watchlist
			} ).then( function ( r2 ) {
				feito( { tipo: 'aviso', titulo: atalaia.discussao( criador ), usuario: criador, revid: novaRevisao( r2 ),
					detalhe: atalaia.msg( 'acoes-er-aviso', o.regra.rule ) } );
				return { criador: criador };
			} );
		} );
	} );
}

atalaia.operacoes.proporER = proporER;

/** Diálogo "Propor eliminação rápida": só as regras que valem para o domínio da página */
function dialogoER( item, app ) {
	var pagina = ( item.historicoPagina && item.historicoPagina.pagina ) || {},
		regras = regrasER( { ns: item.ns, redirecionamento: !!pagina.redirect } ),
		$regra = $( '<select class="atalaia-campo"></select>' ),
		$obs = $( '<input type="text" class="atalaia-campo">' ).attr( 'placeholder', atalaia.msg( 'acoes-er-obs-dica' ) ),
		$aviso = $( '<select class="atalaia-campo"></select>' ).append(
			$( '<option value="Aviso-ER"></option>' ).text( atalaia.msg( 'acoes-er-aviso-padrao' ) ),
			$( '<option value="Aviso-ER-novato"></option>' ).text( atalaia.msg( 'acoes-er-aviso-novato' ) ),
			$( '<option value=""></option>' ).text( atalaia.msg( 'acoes-er-sem-aviso' ) )
		),
		$dica = $( '<p class="atalaia-dica"></p>' ),
		$dlg;

	if ( !regras.length ) {
		app.status( item, 'aviso', atalaia.msg( 'acoes-er-sem-regras' ) );
		return null;
	}
	regras.forEach( function ( r ) {
		$( '<option></option>' ).val( r.rule ).text( r.rule + ' — ' + r.title ).appendTo( $regra );
	} );
	// Contas novas: o aviso para novatos vem marcado
	if ( item.anonimo || item.temporario || ( item.info && item.info.editcount <= atalaia.config.fila.novato ) ) {
		$aviso.val( 'Aviso-ER-novato' );
	}

	function regra() {
		var id = $regra.val();

		return regras.filter( function ( r ) {
			return r.rule === id;
		} )[ 0 ];
	}
	function atualizar() {
		var r = regra();

		$aviso.prop( 'disabled', !!r.noWarn );
		$dica.text( r.noWarn ? atalaia.msg( 'acoes-er-regra-sem-aviso', r.rule ) : '' );
	}
	function enviar() {
		var r = regra();

		atalaia.fechar( $dlg );
		app.status( item, '', atalaia.msg( 'acoes-er-propondo', r.rule ) );
		proporER( item, { regra: r, obs: $obs.val(), aviso: r.noWarn ? '' : $aviso.val() } ).then( function ( res ) {
			if ( atalaia.can( 'patrol' ) && item.patrulhada === false ) {
				patrulhar( item );
			}
			app.status( item, 'ok', res.criador ? atalaia.msg( 'acoes-er-proposta-avisado', r.rule, res.criador ) :
				atalaia.msg( 'acoes-er-proposta', r.rule ) );
			app.depois( item, 'eliminar' );
		}, function ( c, d ) {
			app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
		} );
	}

	$regra.on( 'change', atualizar );
	$dlg = atalaia.dialogo( {
		title: atalaia.msg( 'acoes-er-titulo', item.pagina ),
		width: 560,
		content: [
			linha( atalaia.msg( 'acoes-er-regra' ), $regra ),
			linha( atalaia.msg( 'acoes-er-obs' ), $obs ),
			linha( atalaia.msg( 'acoes-er-aviso-criador' ), $aviso ),
			$dica,
			$( '<p class="atalaia-dica"></p>' ).append(
				$( '<a target="_blank" rel="noopener"></a>' )
					.attr( 'href', 'https://copyvios.toolforge.org/?lang=pt&project=wikipedia&action=search&use_engine=1&use_links=1&title=' +
						encodeURIComponent( item.pagina ) )
					.text( atalaia.msg( 'acoes-er-vda' ) ),
				document.createTextNode( ' ' + atalaia.msg( 'acoes-er-vda-dica' ) )
			)
		],
		buttons: [
			{ text: atalaia.msg( 'acoes-er-propor' ), 'class': 'ui-priority-primary ui-button-red', click: enviar },
			{ text: atalaia.msg( 'core-cancelar' ), click: function () {
				atalaia.fechar( $dlg );
			} }
		]
	} );
	atualizar();
	return $dlg;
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
	grupo: 'reverter',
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
	id: 'reverter-avisar',
	grupo: 'reverter',
	label: atalaia.msg( 'acao-reverter-avisar' ),
	title: atalaia.msg( 'acao-reverter-avisar-dica' ),
	icon: 'reverter-avisar',
	tipo: 'perigo',
	menu: true,
	disponivel: function ( item ) {
		return deOutro( item ) && !item.novo && atalaia.can( 'edit' );
	},
	executar: function ( item, app, $botao ) {
		confirmarReversao( item, function () {
			menuReverterAvisar( item, app, $botao );
		} );
	}
} );

atalaia.registrarAcao( {
	id: 'reverter',
	grupo: 'reverter',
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
	grupo: 'reverter',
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
	grupo: 'usuario',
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
	grupo: 'usuario',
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
	id: 'bloquear',
	grupo: 'usuario',
	label: atalaia.msg( 'acao-bloquear' ),
	title: atalaia.msg( 'acao-bloquear-dica' ),
	icon: 'bloquear',
	tipo: 'perigo',
	disponivel: function ( item ) {
		return deOutro( item ) && atalaia.can( 'block' );
	},
	executar: function ( item, app ) {
		abrirBloqueio( item, app, atalaia.avisos.item( 'vandalismo' ) );
	}
} );

atalaia.registrarAcao( {
	id: 'aprovar',
	grupo: 'pagina',
	label: atalaia.msg( 'acao-aprovar' ),
	title: atalaia.msg( 'acao-aprovar-dica' ),
	icon: 'aprovar',
	tipo: 'bom',
	disponivel: function ( item ) {
		return deOutro( item ) && ( atalaia.can( 'patrol' ) || !item.anonimo );
	},
	executar: aprovar
} );

atalaia.registrarAcao( {
	id: 'eliminar-rapida',
	grupo: 'pagina',
	label: atalaia.msg( 'acao-eliminar-rapida' ),
	title: atalaia.msg( 'acao-eliminar-rapida-dica' ),
	icon: 'eliminacao',
	tipo: 'perigo',
	disponivel: function ( item ) {
		return !!item && !item.apagada && atalaia.can( 'edit' ) &&
			atalaia.catalogo.erProibidos.indexOf( item.ns ) === -1 &&
			regrasER( { ns: item.ns, redirecionamento: !!( item.historicoPagina && item.historicoPagina.pagina && item.historicoPagina.pagina.redirect ) } ).length > 0;
	},
	executar: dialogoER
} );

atalaia.registrarAcao( {
	id: 'patrulhar',
	grupo: 'pagina',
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
	grupo: 'pagina',
	label: atalaia.msg( 'acao-agradecer' ),
	title: atalaia.msg( 'acao-agradecer-dica' ),
	icon: 'agradecer',
	disponivel: function ( item ) {
		return deOutro( item ) && !item.anonimo && !item.temporario;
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
	id: 'boas-vindas',
	grupo: 'pagina',
	label: atalaia.msg( 'acao-boas-vindas' ),
	title: atalaia.msg( 'acao-boas-vindas-dica' ),
	icon: 'boas-vindas',
	disponivel: function ( item ) {
		return deOutro( item ) && atalaia.can( 'edit' );
	},
	executar: function ( item, app ) {
		discussao( item.usuario ).then( function ( disc ) {
			if ( disc.existe ) {
				app.status( item, 'aviso', atalaia.msg( 'acoes-ja-tem-discussao' ) );
				return;
			}
			return boasVindas( item.usuario ).then( function () {
				app.status( item, 'ok', atalaia.msg( 'acoes-boas-vindas-dadas', item.usuario ) );
			} );
		} ).then( null, function ( c, d ) {
			app.status( item, 'erro', atalaia.msg( 'acoes-falhou', atalaia.erro( c, d ) ) );
		} );
	}
} );

atalaia.registrarAcao( {
	id: 'ignorar',
	grupo: 'usuario',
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
	grupo: 'navegar',
	label: atalaia.msg( 'acao-anterior' ),
	icon: 'anterior',
	tipo: 'navegar',
	executar: function ( item, app ) {
		app.anterior();
	}
} );

atalaia.registrarAcao( {
	id: 'proxima',
	grupo: 'navegar',
	label: atalaia.msg( 'acao-proxima' ),
	icon: 'proxima',
	tipo: 'navegar',
	executar: function ( item, app ) {
		app.proxima();
	}
} );

atalaia.registrarAcao( {
	id: 'pagina',
	grupo: 'links',
	label: atalaia.msg( 'acao-pagina' ),
	icon: 'pagina',
	tipo: 'navegar',
	executar: function ( item ) {
		abrir( item.pagina );
	}
} );

atalaia.registrarAcao( {
	id: 'historico',
	grupo: 'links',
	label: atalaia.msg( 'acao-historico' ),
	icon: 'historico',
	tipo: 'navegar',
	executar: function ( item ) {
		abrir( item.pagina, { action: 'history' } );
	}
} );

atalaia.registrarAcao( {
	id: 'contribuicoes',
	grupo: 'links',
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
	grupo: 'navegar',
	label: atalaia.msg( 'acao-pausar' ),
	icon: 'pausar',
	tipo: 'navegar',
	somenteAtalho: true,
	executar: function ( item, app ) {
		app.pausar();
	}
} );

atalaia.dialogos = {
	aviso: dialogoAviso,
	notificar: dialogoNotificar,
	perguntar: perguntar,
	confirmar: confirmar,
	bloqueio: dialogoBloqueio,
	er: dialogoER,
	sugerirBloqueio: sugerirBloqueio,
	menuReverterAvisar: menuReverterAvisar
};
atalaia.reverterEAvisar = reverterEAvisar;
atalaia.confirmarReversao = confirmarReversao;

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

/* ===== Atalaia-blocos.js ===== */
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

/* ===== Atalaia-demo.js ===== */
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
 *   do Atalaia no primeiro clique). No Ronda 0.17.8 ou mais novo, o botão fica no
 *   menu Complementos da barra (ronda.addons.add); antes, direto na barra.
 *
 * Do lado do Ronda, a integração usa (desde a versão 0.16.0):
 *   ronda.mountToolbar( $container, ctx ) — monta a barra num contêiner, para um contexto;
 *   ronda.contextFor( { page, ns, oldId, newId, user } ) — contexto de um diff;
 *   ronda.useContext( ctx ) — troca o contexto usado pelos módulos;
 *   ronda.refreshToolbar() — remonta a barra depois de um módulo registrado tarde;
 *   ronda.HOST_PAGES — páginas em que a barra é montada por outra ferramenta.
 *   mw.hook( 'ronda.saved' ) — edições e reversões gravadas pelos botões do Ronda, que
 *     contam na sessão, nas estatísticas e na sugestão de proteção do Atalaia;
 *   ronda.addons.add( { id, label, title, source, isAvailable, open } ) (0.17.8) — o
 *     botão Atalaia no menu Complementos.
 * Com um Ronda mais antigo, só a reversão e o Avisar dele são usados.
 */
( function ( atalaia ) {
'use strict';

function R() {
	return window.ronda || null;
}

/** O Ronda está instalado e a integração ligada */
function ativo() {
	// Na demonstração, o Ronda fica de fora: os módulos dele usariam a wiki de verdade
	return !!R() && !!R().modules && atalaia.config.ronda.usar !== false && !( atalaia.demo && atalaia.demo.ativo );
}

/** Dá para montar a barra do Ronda dentro do Atalaia (Ronda 0.16.0 ou mais novo) */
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
	// Complementos (m.addon) são de outras ferramentas, como o próprio botão Atalaia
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

				// O Reverter do Ronda passa pela mesma confirmação das contas de confiança
				if ( m.id === 'reverter' && atalaia.confirmarReversao ) {
					atalaia.confirmarReversao( item, abre );
				} else {
					abre();
				}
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

/**
 * Abre um módulo do Ronda (ex.: 'bloqueio') para a edição em análise.
 * @return {boolean} false se o Ronda não estiver ativo ou o módulo não valer para a edição
 */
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
	abrirModulo: abrirModulo,
	abrirFaixa: abrirFaixa,
	gravou: gravouNoRonda
};

/**
 * O que o Ronda gravou (hook ronda.saved, Ronda 0.16.0): reversões da página em análise
 * e edições na discussão do usuário dela contam na sessão, nas estatísticas e na
 * sugestão de proteção, como as feitas pelos ícones do Atalaia. Não muda de edição:
 * o Ronda pode seguir com o Avisar depois de reverter.
 */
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
