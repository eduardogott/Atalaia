# Atalaia — referência técnica

Como o Atalaia funciona por dentro. Para gerar, testar e publicar, veja [desenvolvimento.md](desenvolvimento.md).

## Princípios

- **O mesmo código na wiki e no desktop.** A tela vive em [Especial:Página em branco/Atalaia](https://pt.wikipedia.org/wiki/Especial:Página_em_branco/Atalaia) (a página especial em branco aceita qualquer subpágina e não tem conteúdo próprio). O aplicativo de desktop só abre essa página numa janela e injeta o carregador.
- **Só a API do wiki.** A pt.wikipedia bloqueia, pela política de segurança (CSP), a maior parte dos domínios externos. A fila usa `list=recentchanges` do próprio wiki, que já traz as pontuações do ORES e o estado de patrulha; não usamos o EventStreams.
- **Cada ferramenta funciona sozinha.** Sem o Ronda, o Atalaia tem as suas ações; com ele, usa as do Ronda também. Nenhum dos dois quebra se o outro faltar ou for de uma versão antiga.
- **Avisos compatíveis com o Ronda.** Mesmos ids, predefinições, resumos ("Segundo aviso sobre vandalismo") e marca oculta (`<!-- ronda-aviso:vandalismo:2:2026-12-01 -->`). Um reconhece o nível dos avisos deixados pelo outro.
- **Interface nativa**, como no Ronda: jQuery UI 1.9.2 do MediaWiki, controles do HTML, variáveis de cor do Codex (modo escuro) e ícones do Codex.
- **Rastreável.** Toda edição leva `(via [[Usuário:Hyperxzy/Atalaia|Atalaia]] #Atalaia)` no fim do resumo; o texto é fixo.

## Fila e pontuação

A cada `fila.intervalo` segundos (8 por padrão), o Atalaia pede as mudanças recentes desde a última consulta (`rcend`), com `rcprop=…|oresscores|patrolled` e os filtros da configuração (`rcnamespace`, `rcshow=!bot|!patrolled|anon…`, `rctype`, `rcexcludeuser`). Depois:

1. busca os dados das contas registradas novas (`list=users`: edições, registro, grupos), em lotes de 50, com cache;
2. aplica os filtros que a API não faz (lista branca, "novatos");
3. calcula a **pontuação** (`atalaia.fila.pontuar`), com os pesos de `config.pontuacao`:

| Sinal | Peso padrão |
|---|---|
| Probabilidade de dano (ORES *damaging*) | × 60 |
| Probabilidade de má-fé (1 − ORES *goodfaith*) | × 30 |
| IP / conta temporária | + 15 |
| Conta com até `fila.novato` edições (50) | + 10 |
| Nível do último aviso recebido (já conhecido) | + 15 por nível |
| Remoção de mais de 500 bytes | + 15 |
| Página nova | + 5 |
| Etiquetas: `mw-blank` +40, `mw-replace` +25, `mw-removed-redirect` +10, `mw-rollback` −40, `mw-undo` −25, `mw-manual-revert` −20 | |

4. põe na **fila** (`atalaia.fila.Fila`): edições seguidas do mesmo usuário na mesma página viram uma entrada só (diff acumulado, `contagem`, todas as `rcids` para patrulhar); uma edição de outra pessoa na mesma página tira a anterior (ela deixou de ser a atual) e só entra se passar da pontuação mínima. Versões já vistas não voltam. A fila é ordenada pela pontuação (Huggle) ou pelo horário (RTRC) e tem no máximo `fila.maximo` entradas.

Se a edição aberta na tela receber uma edição nova de outra pessoa, a ficha avisa ("X editou a página depois desta edição").

## Ações

Registradas com `atalaia.registrarAcao( { id, label, title, icon, tipo, disponivel( item ), executar( item, app ) } )`.

| Ação | Tecla | O que faz |
|---|---|---|
| Reverter vandalismo e avisar | Q | Com o direito `rollback`, reversão rápida; sem ele, desfaz até a última versão de outra pessoa. Depois, conforme `avisos.aposVandalismo`: avisa sozinho no nível seguinte (`automatico`), abre o diálogo (`perguntar`) ou nada (`nunca`). Se o usuário já tem o terceiro aviso, abre a notificação de vandalismo. Não avisa de novo se o mesmo aviso foi deixado nas últimas 24 h ou se a discussão foi editada há menos de um minuto |
| Reverter | R | Desfaz, sem avisar |
| Reverter (boa-fé) | G | Pede o motivo e desfaz com o resumo de boa-fé |
| Avisar | W | Diálogo do Atalaia (aviso, nível sugerido, página) ou o Avisar do Ronda |
| Notificar vandalismo | V | Pedido em WP:Pedidos/Notificações de vandalismo, com o modelo `/Padrão` da página |
| Marcar como patrulhada | P | `action=patrol` em todas as mudanças da entrada |
| Agradecer | T | `action=thank` |
| Ignorar usuário | I | Lista branca (salva nas preferências); as edições dele saem da fila |
| Anterior / Próxima | ← / → | Histórico do que já foi visto; a próxima é a primeira da fila |
| Página, histórico, contribuições | O, H, C | Abrem em outra aba (no desktop, no navegador padrão) |
| Pausar / continuar | Espaço | Para de consultar |

As reversões usam o mesmo plano da reversão rápida do Ronda: a última edição tem de ser do usuário; se não for, nada é gravado. Desfazer (sem rollback) marca a edição como patrulhada depois (`revert.patrol`).

## Tela

Em `Especial:Página em branco/Atalaia`, a tela ocupa a janela inteira (posição fixa por cima da página da wiki; os diálogos do jQuery UI ficam por cima dela). Visual próprio, inspirado no awb-rs: as cores ficam em variáveis `--a-*` em `src/Atalaia.css`, com um tema claro e um escuro. O tema vale para a tela e para os diálogos (classe `atalaia-dialogo`) pelo atributo `data-atalaia-tema` em `<html>`: em "automático", segue o modo escuro do skin (`skin-theme-clientpref-night`, ou `-os` com o sistema escuro); o botão de tema guarda a escolha no navegador (`localStorage`, chave `atalaia-tema`). O diff vem do próprio MediaWiki (`action=compare`, `difftype=table` ou `inline`, conforme `config.diff.estilo`), com as cores do Atalaia por cima das do skin.

## Barra de ações

`config.barra.modo`:
- `'icones'` (padrão): os ícones das ações, na ordem de `config.barra.itens` (`[ { id, ativo } ]`; sem ela, a ordem de `atalaia.catalogo.barra`). Com o Ronda instalado, os módulos dele entram na lista (`ronda-<id>`, `ronda-admin-<id>`), desligados até o usuário escolher. `barra.rotulos` mostra o nome junto do ícone. As teclas ficam em `config.atalhos` (por cima de `atalaia.catalogo.atalhos`).
- `'ronda'`: a barra do próprio Ronda, com o contexto da edição, no lugar dos ícones (ficam só Anterior e Próxima do Atalaia).

Tudo isso se escolhe em **Personalizar a barra**.

## Integração com o Ronda

Em `src/Atalaia-ronda.js` (`atalaia.ronda`); do lado do Ronda, a partir da 0.7.25:

| Ronda | Uso no Atalaia |
|---|---|
| `ronda.contextFor( { page, ns, oldId, newId, user } )` | Contexto de diff da edição em análise |
| `ronda.mountToolbar( $container, ctx )` | Barra do Ronda dentro da tela (visível no modo `'ronda'`; escondida no modo de ícones, só para receber os painéis, como Informações) |
| `ronda.useContext( ctx )` | Antes de abrir um módulo pelo ícone |
| `ronda.registerModule` + `ronda.refreshToolbar()` | Botão **Atalaia** na barra, registrado pelo carregador no hook `ronda.ready` |
| `ronda.HOST_PAGES` | O Ronda não põe a barra no topo da página do Atalaia |
| `ronda.getModule( 'avisar' ).open( ctx )` com `ctx.preselect` | Avisar do Ronda (opção `ronda.avisar`) |

Com um Ronda anterior à 0.7.25, só os módulos que abrem diálogos (como Reverter e Avisar) funcionam pelos ícones, e o modo `'ronda'` fica indisponível.

Opções: `ronda.usar` (integrar), `ronda.avisar` (usar o Avisar do Ronda), `ronda.botao` (botão na barra do Ronda).

## Configuração

Tudo opcional. As preferências ficam na conta (opção `userjs-atalaia`); `window.atalaiaConfig`, no common.js, vale por cima. `summarySuffix` e `tag` são fixos.

```js
window.atalaiaConfig = {
	dryRun: false,
	fila: {
		intervalo: 8, limite: 100, dominios: [ 0 ], usuarios: 'todos', // 'anonimos' | 'registrados' | 'novatos'
		novato: 50, naoPatrulhadas: true, robos: false, proprias: false, novas: true,
		minimo: 0, ordem: 'pontuacao', maximo: 300, alerta: 0
	},
	pontuacao: { dano: 60, maFe: 30, anonimo: 15, temporario: 15, novato: 10, aviso: 15, remocao: 15, nova: 5, etiquetas: { 'mw-blank': 40 } },
	revert: { patrol: true, proxima: true, summary: '…', agfSummary: '…', vandalSummary: '…' },
	avisos: { janela: 30, marca: true, confirmar: true, aposVandalismo: 'automatico' },
	barra: { modo: 'icones', rotulos: false, itens: null },
	diff: { estilo: 'lado' },                // 'lado' | 'unificado'
	atalhos: { reverter: 'x' },
	ronda: { usar: true, avisar: true, botao: true },
	listaBranca: [],
	messages: { 'acao-reverter': 'Desfazer' }
};
```

## Para desenvolvedores

O Atalaia expõe `window.atalaia` e dispara os hooks `atalaia.ready` (depois de iniciar), `atalaia.app` (tela montada) e `atalaia.item` (edição mostrada, ou `null`).

| Função | Uso |
|---|---|
| `atalaia.iniciar()` | Busca os direitos e, na página certa, monta a tela (idempotente) |
| `atalaia.montar( 'tela' \| 'faixa', [$alvo] )` / `atalaia.desmontar()` | Monta/desmonta a tela |
| `atalaia.registrarAcao( acao )` / `atalaia.acao( id )` | Ações da barra |
| `atalaia.fila.parametros / normalizar / pontuar / passa / Fila / Consulta` | Fila |
| `atalaia.reversao.plano / resumo` | Plano e resumo da reversão |
| `atalaia.avisos.anterior / maior / sugerir / montar / resumo / confirmacoes` | Avisos |
| `atalaia.operacoes.reverter / enviarAviso / notificarVandalismo / patrulhar / agradecer / discussao` | Operações na wiki |
| `atalaia.salvarPreferencias( { 'caminho.com.pontos': valor } )` | Grava preferências na conta |
| `atalaia.app.status / depois / proxima / anterior / ignorar / pausar` | O que as ações usam da tela |
