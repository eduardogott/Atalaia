# Atalaia — referência técnica

Como o Atalaia funciona por dentro. Para gerar, testar e publicar, veja [desenvolvimento.md](desenvolvimento.md).

## Princípios

- **O mesmo código na wiki e no desktop.** A tela vive em [Especial:Página em branco/Atalaia](https://pt.wikipedia.org/wiki/Especial:Página_em_branco/Atalaia) (a página especial em branco aceita qualquer subpágina e não tem conteúdo próprio). O aplicativo de desktop só abre essa página numa janela e injeta o carregador.
- **Só a API do wiki.** A pt.wikipedia bloqueia, pela política de segurança (CSP), a maior parte dos domínios externos. A fila usa `list=recentchanges` do próprio wiki, que já traz as pontuações do ORES e o estado de patrulha; não usamos o EventStreams.
- **Cada ferramenta funciona sozinha.** Sem o Ronda, o Atalaia tem as suas ações; com ele, usa as do Ronda também. Nenhum dos dois quebra se o outro faltar ou for de uma versão antiga.
- **Avisos compatíveis com o Ronda.** Mesmos ids, predefinições, resumos ("Segundo aviso sobre vandalismo") e marca oculta (`<!-- ronda-aviso:vandalismo:2:2026-12-01 -->`). Um reconhece o nível dos avisos deixados pelo outro.
- **Interface nativa**, como no Ronda: jQuery UI 1.9.2 do MediaWiki, controles do HTML, o visual do Codex, o sistema de design da Wikimedia (tokens de cor, fonte, tamanho, borda e sombra, nos modos claro e escuro, e os componentes no formato do Codex) e ícones do Codex.
- **Rastreável.** Toda edição leva `(via [[Usuário:Hyperxzy/Atalaia|Atalaia]] #Atalaia)` no fim do resumo; o texto é fixo.

## Filas

As filas ficam em abas (`config.filas`, ativa em `config.filaAtiva`). Cada uma tem a sua consulta e os seus filtros; a ativa consulta a cada `fila.intervalo` segundos (15 por padrão, como o RTRC; ajustável nas Preferências) e as outras, 4 vezes mais devagar, só para a contagem das abas. A consulta segue rodando com uma edição aberta: as novas entram na lista na hora, destacadas por alguns segundos, e sem puxar a rolagem de volta. A ordem padrão é por horário (as mais novas no topo; `fila.ordem`), e cada fila pode trocar para a pontuação. Uma versão vista numa fila não volta em outra.

Filas de fábrica: **Mudanças recentes**, **Novatos**, **Páginas novas** e **Páginas vigiadas**. O botão de funil (ou um clique duplo na aba) abre o editor; o **+** cria uma fila nova.

| Campo | Filtro |
|---|---|
| `fonte` | `'recentes'` (`list=recentchanges`), `'novas'` (`rctype=new`) ou `'vigiadas'` (`list=watchlist`) |
| `dominios`, `novas`, `robos`, `proprias` | Domínios, criação de páginas, robôs e as suas edições |
| `naoPatrulhadas`, `excluirAutopatrulhadas` | `!patrolled` e `!autopatrolled` (só para quem pode patrulhar) |
| `usuarios` | `'todos'` ou `'novatos'` (contas com até `fila.novato` edições). A pt.wikipedia não tem mais edições de IPs, e as contas temporárias não editam páginas; filas salvas com os filtros antigos (`'anonimos'`, `'temporarios'`, `'registrados'`) passam a valer como `'todos'` |
| `gruposIncluir`, `gruposExcluir` | Só (ou nunca) usuários destes grupos, por exemplo `extendedconfirmed` |
| `edicoesMin`, `edicoesMax`, `idadeMax` | Número de edições e idade da conta, em dias |
| `oresMin`, `deltaMin`, `deltaMax` | Dano provável mínimo (%) e bytes mudados |
| `etiquetasIncluir`, `etiquetasExcluir` | Etiquetas (`mw-blank`, `mw-replace`…) |
| `tituloIncluir`, `tituloExcluir` | Expressões regulares sobre o título |
| `minimo`, `ordem` | Pontuação mínima e ordem (`'pontuacao'` ou `'tempo'`) |

A consulta (`atalaia.fila.parametros`) pede só o que veio desde a anterior, com `oresscores` e o estado de patrulha; o resto (`atalaia.fila.passa`) é filtrado no navegador, depois de buscar os dados das contas (`list=users`, em lotes de 50, com cache).

## Pontuação

`atalaia.fila.pontuar` soma as parcelas abaixo (pesos em `config.pontuacao`) e guarda o detalhe de cada uma, mostrado no bloco Pontuação:

| Sinal | Peso padrão |
|---|---|
| Probabilidade de dano (ORES *damaging*) | × 60 |
| Probabilidade de má-fé (1 − ORES *goodfaith*) | × 30 |
| IP / conta temporária (não ocorre mais na pt.wikipedia; fica para outras wikis) | + 15 |
| Conta com até `fila.novato` edições (50) | + 10 |
| Conta de confiança (`grupos`; vale só o grupo que desconta mais): autoconfirmado estendido −10, autorrevisor −25, reversor ou eliminador −30, administrador ou burocrata −40 | até − 40 |
| Nível do último aviso recebido | + 15 por nível |
| Bloqueado agora | + 40 |
| Bloqueios anteriores, pela idade (`bloqueiosAnteriores`): menos de 7 dias +40, de 7 a 30 dias +25, de 30 a 90 dias +15, de 90 dias a 1 ano +10, mais de 1 ano 0. Contam os 3 que valem mais; o bloqueio em vigor fica fora (vale o "bloqueado agora"), e os que duraram menos de `bloqueioMinimo` minutos (60), pela duração ou por um desbloqueio logo depois, também (costumam ser erros corrigidos; valem ainda para a contagem do bloco Usuário) | até + 120 |
| Fração das últimas 50 edições revertidas (a partir de 20%) | × 40 |
| Registros no filtro de abusos nos últimos 30 dias | + 3 cada (até 5) |
| Conta travada globalmente ou bloqueio global | + 40 |
| Bloqueada em outras wikis | + 10 por wiki (até 3) |
| Remoção de mais de 500 bytes | + 15 |
| Página nova | + 5 |
| Etiquetas: `mw-blank` +40, `mw-replace` +25, `mw-removed-redirect` +10, `mw-rollback` −40, `mw-undo` −25, `mw-manual-revert` −20 | |

O nível de aviso e o histórico do usuário (bloqueios, revertidas, filtro de abusos) são carregados quando uma edição dele é aberta (`atalaia.operacoes.discussao` e `perfil`); a partir daí, as edições dele em todas as filas são pontuadas de novo.

## Filtros de edições

Em `src/Atalaia-filtros.js` (`atalaia.filtros`), no estilo do [wikifilters](https://github.com/eduardogott/wikifilters): filtros por expressões regulares, cada um com as suas condições e as suas ações. Valem para todas as filas, depois dos filtros da fila (`atalaia.fila.passa`): uma edição que a fila não aceita não chega aos filtros.

**Onde ficam.** Numa página JSON da wiki, por padrão `Usuário:<você>/Atalaia-filtros.json` (`filtros.pagina`; `$1` = você). As páginas `.json` no domínio do usuário só podem ser editadas pelo dono e pelos administradores de interface. O botão **Filtros de edições** do topo edita a lista (nada é gravado até **Salvar**, numa edição só, com o resumo "Filtros do Atalaia (n)"), e também se pode editar a página à mão. `filtros.paginas` são listas de outras pessoas que você segue, só para leitura; cada filtro delas pode ser desligado só para você (`filtros.desligados`, com as chaves `Página#id`). `filtros.lista`, no common.js, acrescenta filtros sem página. As páginas são lidas numa consulta só (`prop=revisions`) antes de as filas começarem (ou depois de 5 s sem resposta) e relidas a cada `filtros.recarregar` minutos (5); se a lista mudou, as edições das filas são avaliadas de novo.

```json
{
	"filtros": [
		{
			"id": "spotify",
			"nome": "Ligações do Spotify",
			"adicionado": [ "open\\.spotify\\.com", "spotify:(track|album|artist)" ],
			"dominios": [ 0 ],
			"isentos": [ "extendedconfirmed" ],
			"acoes": { "destacar": "laranja", "fixar": true, "som": "bipe" }
		}
	]
}
```

| Campo | Condição |
|---|---|
| `titulo`, `resumo`, `usuario`, `etiquetas` | Expressão regular (ou lista delas) sobre o título (com o domínio), o resumo, o nome do usuário e as etiquetas (basta uma etiqueta casar) |
| `adicionado`, `removido` | Sobre o texto que a edição acrescentou ou tirou. Do diff (`action=compare`, `difftype=table`): nas linhas mudadas, só os trechos marcados (`<ins>`/`<del>`); as linhas novas ou tiradas inteiras contam inteiras; numa página nova, o texto todo. `^` e `$` valem por linha |
| `todos` | Numa lista, todas as expressões precisam casar (padrão: basta uma) |
| `maiusculas` | Diferenciar maiúsculas de minúsculas (padrão: não) |
| `dominios` | Só estes domínios |
| `isentos` | Quem tem algum destes grupos não é filtrado (IPs contam como `*`) |
| `edicoesMax` | Só contas com até N edições |
| `ativo` | `false` desliga o filtro |

Todas as condições preenchidas precisam casar. Um filtro sem nenhuma condição de texto (título, resumo, usuário, etiquetas, acrescentado ou removido) é recusado, porque casaria com tudo. Expressões inválidas, cores e sons desconhecidos aparecem como erros no diálogo, e o filtro fica parado até ser corrigido.

| Ação (`acoes`) | O que faz |
|---|---|
| `ocultar` | A edição não entra na fila. Vale mais que as outras ações: se um filtro que oculta casou, os outros nem baixam o diff |
| `destacar` | `vermelho`, `laranja`, `amarelo`, `verde`, `azul` ou `roxo` (`true` = amarelo): a entrada da fila ganha a faixa e o fundo da cor; a pílula com o nome do filtro aparece na fila e na ficha da edição |
| `fixar` | Fica no topo da fila, acima da ordem escolhida, e é a próxima a abrir (a aberta continua aberta). Entra mesmo abaixo da pontuação mínima da fila (vale para qualquer edição marcada por um filtro) |
| `som` | `bipe`, `duplo`, `alarme`, `suave` (gerados pelo Web Audio, sem baixar nada) ou um endereço `https://` de um arquivo de áudio. Um som por vez, uma vez por versão, mesmo que a edição entre em várias filas. Volume em `filtros.volume`. Os navegadores só tocam depois do primeiro clique ou tecla na página |
| `notificar` | Notificação do sistema (do navegador ou do aplicativo de desktop) quando a janela não está à vista |

**Custo.** O diff só é baixado para os filtros que olham o texto (`adicionado`, `removido`) e só para as edições que já passaram nas outras condições deles; no máximo 4 ao mesmo tempo. É o mesmo diff que a tela mostra (`atalaia.fila.diff`, em cache): abrir a edição depois não baixa de novo. Um filtro só com `adicionado` baixa o diff de toda edição que entra nas filas. Essas edições entram na fila assim que o texto chega; abrir a próxima sozinha (com o painel vazio) espera o lote inteiro, para abrir a mais suspeita.

Funções: `normalizar`, `ler`, `serializar`, `textos`, `avaliar`, `verificar` (puras, em `tests/filtros.test.js`); `carregar`, `salvar`, `completar`, `testar`, `tocar`, `ativos`, `acertos` (edições que casaram com cada filtro nesta sessão); `dialogo( app )` e `editor( filtro, app, pronto )`.

## Conferência e edições compactadas

Na fila, edições seguidas do mesmo usuário na mesma página viram uma entrada só; uma edição de outra pessoa na mesma página tira a anterior. Ao **abrir** uma edição, o Atalaia lê o histórico atual da página (`atalaia.fila.conferir`):
- se outra pessoa editou depois (por exemplo, já reverteu), a edição é **pulada** com um aviso (`fila.pularSuperadas`) e conta como "pulada" no rodapé;
- se a página não existe mais, também é pulada;
- senão, a entrada passa a cobrir **todas** as edições seguidas do usuário, inclusive as anteriores à fila e as mais novas: o diff vai da última versão de outra pessoa até a atual, como a reversão faria.

As duas próximas da fila já são conferidas e têm o diff baixado antes.

## Ações

Registradas com `atalaia.registrarAcao( { id, grupo, label, title, icon, tipo, disponivel( item ), executar( item, app, $botao ) } )`.

| Ação | Tecla | O que faz |
|---|---|---|
| Reverter vandalismo e avisar | Q | Com o direito `rollback`, reversão rápida; sem ele, desfaz até a última versão de outra pessoa. Depois, conforme `avisos.aposVandalismo`: avisa sozinho no nível seguinte (`automatico`), abre o diálogo (`perguntar`) ou nada (`nunca`) |
| Reverter e avisar… | E | Menu com os avisos de WP:AU marcados com `reverter` no catálogo; as teclas 1–9 escolhem. Reverte (com a reversão rápida nos de má-fé evidente: vandalismo, testes, remoção, spam, BPV, ataques) e avisa no nível seguinte da série escolhida |
| Reverter | R | Desfaz, sem avisar |
| Reverter (boa-fé) | G | Pede o motivo e desfaz com o resumo de boa-fé |
| Avisar | W | Diálogo do Atalaia (avisos de WP:AU agrupados, nível sugerido, página) ou o Avisar do Ronda |
| Notificar vandalismo | V | Pedido em WP:Pedidos/Notificações de vandalismo, com o modelo `/Padrão` da página |
| Bloquear | K | Com o direito `block`: o Bloquear do Ronda, se instalado; senão, o diálogo do Atalaia |
| Propor eliminação rápida | D | Diálogo com **só as regras de WP:ER que valem para a página**: as do domínio (A em artigos, U em páginas de usuário, P em predefinições, C em categorias, D em discussões), R1 e R2 em redirecionamentos e as gerais (G). Marca `{{ER|regra|3=observação|2=~~~~}}` no topo (em `<noinclude>` nas predefinições), avisa o criador com `Aviso-ER` ou `Aviso-ER-novato` (não avisa você, quem veio de uma moção nem IP que criou há mais de 24 h; nas regras técnicas, ninguém), marca como patrulhada e tem o atalho **Detectar VDA** (copyvios). Recusa se a página já tem marca de eliminação. Não aparece em MediaWiki e Módulo |
| Boa edição | A | Patrulha positiva: marca como patrulhada, agradece (`aprovar.agradecer`) e, se ligado, dá boas-vindas a contas sem discussão (`aprovar.boasVindas`); depois, a próxima |
| Marcar como patrulhada | P | `action=patrol` em cada versão da entrada (`revid`) |
| Agradecer | T | `action=thank` |
| Dar boas-vindas | — | `{{subst:bv}}` numa discussão que ainda não existe |
| Ignorar usuário | I | Lista branca (salva nas preferências); as edições dele saem de todas as filas |
| Anterior / Próxima | ← / → | Histórico do que já foi visto; a próxima é a primeira da fila |
| Página, histórico, contribuições | O, H, C | Abrem em outra aba (no desktop, no navegador padrão) |
| Pausar / continuar | Z | Para de consultar (todas as filas) |

As reversões usam o mesmo plano da reversão rápida do Ronda: a última edição tem de ser do usuário; se não for, nada é gravado. Desfazer (sem rollback) marca as versões como patrulhadas depois (`revert.patrol`).

## Avisos

O catálogo (`atalaia.catalogo.avisos`) segue [WP:AU](https://pt.wikipedia.org/wiki/Wikipédia:Lista_de_predefinições/Mensagens_para_usuários): os avisos por níveis (`{{subst:Aviso-vandalismo|2|Página}}`; em `Aviso-cite fonte`, a página vem antes do nível) e os de nível único usados na patrulha, agrupados como na página. Os ids, os resumos ("Segundo aviso sobre vandalismo") e a marca oculta são os do Ronda.

- **Nível sugerido**: o maior nível da série nos últimos `avisos.janela` dias (marcas ocultas e resumos), mais um.
- **Primeiro aviso**: com `avisos.boasVindas`, um aviso de nível 1 numa discussão que ainda não existe leva `{{subst:bv}}` junto (resumo "Bem-vindo + Aviso sobre…"), como pede WP:AU.
- **Confirmações**: o mesmo aviso nas últimas 24 h, ou a discussão editada há menos de um minuto.
- **Sugestão de bloqueio** (`avisos.sugerirBloqueio`): ao avisar quem já recebeu o nível 3 de qualquer série na janela, o Atalaia não avisa de novo; mostra a sugestão com **Bloquear** (com o direito), **Notificar vandalismo** e **Avisar mesmo assim**.
- **Bloqueio** (sem o Ronda): duração, motivo, impedir criação de contas, autobloqueio (contas) e notificação na discussão com a mesma série do aviso e `b` (`{{subst:Aviso-vandalismo|b|Página|tempo=31 horas}}`). Para quem tem `block` sem ser administrador (reversores), os limites do Ronda: só IPs e contas não confirmadas, até 24 horas, motivo fixo de vandalismo.

## Tela

Em `Especial:Página em branco/Atalaia`, a tela ocupa a janela inteira (posição fixa por cima da página da wiki; os diálogos do jQuery UI ficam por cima dela): os blocos nas colunas da esquerda e da direita (a Fila, com as abas, é um deles e começa à esquerda) e a edição no centro. Os diálogos cabem sempre na janela, também com zoom no navegador: o conteúdo rola e os botões ficam à vista. Nenhuma ligadura tipográfica é usada (`font-variant-ligatures: none`), para que `==`, `->` e afins apareçam como foram digitados. O visual segue o [Codex](https://doc.wikimedia.org/codex/latest/style-guide/overview.html), o sistema de design da Wikimedia: as variáveis `--a-*` de `src/Atalaia.css` têm os valores dos tokens do Codex (o nome de cada token fica no comentário), com os valores do modo claro e os do modo escuro, e botões, campos, abas, chips, mensagens, menus, dicas e diálogos seguem as medidas e os estados dos componentes do Codex. O tema vale para a tela e para os diálogos (classe `atalaia-dialogo`) pelo atributo `data-atalaia-tema` em `<html>`: em "automático", segue o modo escuro do skin (`skin-theme-clientpref-night`, ou `-os` com o sistema escuro); o botão de tema guarda a escolha no navegador (`localStorage`, chave `atalaia-tema`). O diff vem do próprio MediaWiki (`action=compare`, `difftype=table` ou `inline`, conforme `config.diff.estilo`), com as cores do Atalaia por cima das do skin.

## Ao reverter

- **Contas de confiança**: antes de reverter (qualquer reversão, inclusive "Reverter e avisar"), o Atalaia confere os grupos do autor. Se ele for autorrevisor, reversor ou administrador (`revert.confirmarGrupos`), pergunta antes. Para quem é administrador, vale `revert.confirmarGruposAdmin`: só pergunta ao reverter outro administrador. Os dados da conta vêm da fila ou de `list=users`; sem eles, não pergunta. As ações da barra do Ronda seguem as regras do Ronda.
- **Sugestão de proteção**: depois de reverter, se a página teve ao menos `protecao.reversoes` reversões (etiquetas `mw-rollback`, `mw-undo` e `mw-manual-revert`) nas últimas `protecao.horas` horas, contando a sua, e não tem proteção de edição, uma notificação (que não some sozinha) leva ao pedido em `protecao.pedidos` (para administradores, a `action=protect` da página). O bloco Página mostra a contagem e o mesmo atalho. `reversoes: 0` desliga.

## Estatísticas

O rodapé mostra, além dos totais da sessão, os de **hoje** e dos **últimos 7 dias** (revertidas · avisos) e um gráfico miúdo das revertidas por dia; a dica traz cada dia. Ficam só no navegador (`localStorage`, chave `atalaia-estatisticas`, 30 dias); a demonstração não conta. `estatisticas: false` esconde.

## Blocos

As colunas laterais (`src/Atalaia-blocos.js`), como os painéis do Huggle. Cada bloco abre e fecha (o × e o botão **Blocos** do topo), recolhe, muda de altura (arrastando a divisória), de ordem e de coluna (arrastando o título para a outra coluna, ou pela seta do cabeçalho), e as colunas mudam de largura (arrastando a borda de dentro). Os blocos de uma coluna repartem a altura dela em proporção (o peso fica em `altura`): sempre a ocupam inteira, nunca passam do fim da janela, e quando um bloco sai, os que ficam crescem para ocupar o lugar. Arrastar uma divisória passa altura só entre os dois vizinhos. A Fila também é um bloco, mas não fecha. Uma coluna sem blocos some; ao arrastar, vira uma área para soltar. O arranjo fica em `config.blocos` (`[ { id, coluna, aberto, recolhido, altura } ]`), `config.blocosLargura` (direita) e `config.blocosLarguraEsquerda`. Em telas médias, os blocos vão para baixo do painel, lado a lado; no celular, um embaixo do outro.

| Bloco | Conteúdo |
|---|---|
| Usuário | Conta (criação e idade), edições, grupos, bloqueio atual, bloqueios anteriores, **outras wikis** (trava global, bloqueios globais e as wikis em que a conta está bloqueada, com o prazo e o motivo, por `meta=globaluserinfo&guiprop=merged` e `list=globalblocks`), edições revertidas entre as 50 últimas (com barra), registros no filtro de abusos (30 dias) e os avisos recebidos na janela, com o nível |
| Pontuação | Cada parcela da pontuação da edição e o total |
| Página | Proteção, vigilantes, criação e as últimas edições (as do usuário em destaque, reversões marcadas) |
| Contribuições do usuário | As últimas 20, com as revertidas riscadas |
| Sessão | O que você fez (reversões, avisos, pedidos, bloqueios, patrulhas, agradecimentos, boas-vindas), com **desfazer** para as edições gravadas e **desbloquear** para os bloqueios |

O Usuário lê, numa consulta só, `list=blocks|logevents|usercontribs|users`, e o filtro de abusos à parte (`list=abuselog`; sem permissão, fica vazio). As operações gravadas avisam o hook `atalaia.feito`, que alimenta a Sessão. Outros blocos: `atalaia.blocos.registrar( { id, titulo, render( $corpo, app, item ) } )`.

## Barra de ações

`config.barra.modo`:
- `'icones'` (padrão): os ícones das ações, na ordem de `config.barra.itens` (`[ { id, ativo } ]`; sem ela, a ordem de `atalaia.catalogo.barra`). Com o Ronda instalado, os módulos dele entram na lista (`ronda-<id>`, `ronda-admin-<id>`), desligados até o usuário escolher. `barra.rotulos` mostra o nome junto do ícone. As teclas ficam em `config.atalhos` (por cima de `atalaia.catalogo.atalhos`).
- `'ronda'`: a barra do próprio Ronda, com o contexto da edição, no lugar dos ícones (ficam só Anterior e Próxima do Atalaia). A barra do Ronda aparece como numa página comum, com o skin da wiki: o Atalaia não muda as cores nem os botões dela.

Tudo isso se escolhe em **Personalizar a barra**.

## Integração com o Ronda

Em `src/Atalaia-ronda.js` (`atalaia.ronda`); do lado do Ronda, a partir da 0.16.0:

| Ronda | Uso no Atalaia |
|---|---|
| `ronda.contextFor( { page, ns, oldId, newId, user } )` | Contexto de diff da edição em análise |
| `ronda.mountToolbar( $container, ctx )` | Barra do Ronda dentro da tela (visível no modo `'ronda'`; escondida no modo de ícones, só para receber os painéis, como Informações) |
| `ronda.useContext( ctx )` | Antes de abrir um módulo pelo ícone |
| `ronda.registerModule` + `ronda.refreshToolbar()` | Botão **Atalaia** na barra, registrado pelo carregador no hook `ronda.ready` |
| `ronda.HOST_PAGES` | O Ronda não põe a barra no topo da página do Atalaia |
| `ronda.getModule( 'avisar' ).open( ctx )` com `ctx.preselect` | Avisar do Ronda (opção `ronda.avisar`) |
| `mw.hook( 'ronda.saved' )` | O que os botões do Ronda gravam na tela do Atalaia: a reversão da página em análise e a edição na discussão do usuário dela contam na sessão (com "(pelo Ronda)"), nas estatísticas e na sugestão de proteção, sem trocar de edição (o Ronda pode seguir com o Avisar). O desfazer do próprio Ronda não conta |

O Reverter do Ronda pelo ícone passa pela mesma confirmação das contas de confiança das reversões do Atalaia. Na barra do próprio Ronda (modo `'ronda'`), vale o comportamento dele.

Os testes com o Ronda de verdade (`tests/ronda.test.js`) usam `RONDA_SRC` ou `../ronda/src`; no CI, o fluxo baixa o Ronda do [LittSun/Ronda](https://github.com/LittSun/Ronda) (enquanto a integração não estiver no main de lá, o ramo `integracao-atalaia` do fork eduardogott/Ronda). Sem a API da 0.16.0, esses testes são pulados.

Com um Ronda anterior à 0.16.0, só os módulos que abrem diálogos (como Reverter e Avisar) funcionam pelos ícones, e o modo `'ronda'` fica indisponível.

Opções: `ronda.usar` (integrar), `ronda.avisar` (usar o Avisar do Ronda), `ronda.botao` (botão na barra do Ronda).

## Configuração

Tudo opcional. As preferências ficam na conta (opção `userjs-atalaia`); `window.atalaiaConfig`, no common.js, vale por cima. `summarySuffix` e `tag` são fixos.

```js
window.atalaiaConfig = {
	dryRun: false,
	demo: false,                              // modo de demonstração (também ?atalaiademo=1)
	fila: { intervalo: 15, ordem: 'tempo', limite: 100, novato: 50, maximo: 300, alerta: 0, pularSuperadas: true },
	filas: [ { id: 'recentes', nome: 'Mudanças recentes', fonte: 'recentes', dominios: [ 0 ], naoPatrulhadas: true, … } ],
	filaAtiva: 'recentes',
	pontuacao: { dano: 60, maFe: 30, anonimo: 15, temporario: 15, novato: 10, grupos: { extendedconfirmed: -10, autoreviewer: -25, rollbacker: -30, eliminator: -30, sysop: -40, bureaucrat: -40 }, aviso: 15, remocao: 15, nova: 5,
		bloqueado: 40, bloqueioMinimo: 60, bloqueiosAnteriores: [ { dias: 7, pontos: 40 }, { dias: 30, pontos: 25 }, { dias: 90, pontos: 15 }, { dias: 365, pontos: 10 } ],
		revertidas: 40, filtro: 3, etiquetas: { 'mw-blank': 40 } },
	revert: { patrol: true, proxima: true, summary: '…', agfSummary: '…', vandalSummary: '…', warnSummary: '…',
		confirmarGrupos: [ 'autoreviewer', 'rollbacker', 'sysop' ], confirmarGruposAdmin: [ 'sysop' ] },
	protecao: { reversoes: 3, horas: 24, pedidos: 'Wikipédia:Pedidos/Proteção' },
	estatisticas: true,
	avisos: { janela: 30, marca: true, confirmar: true, aposVandalismo: 'automatico', boasVindas: true, sugerirBloqueio: true },
	aprovar: { agradecer: true, boasVindas: false },
	blocos: null, blocosLargura: 340, blocosLarguraEsquerda: 300,
	barra: { modo: 'icones', rotulos: false, itens: null },
	diff: { estilo: 'lado' },                // 'lado' | 'unificado'
	atalhos: { reverter: 'x' },
	ronda: { usar: true, avisar: true, botao: true },
	listaBranca: [],
	filtros: { ativo: true, pagina: null, paginas: [], desligados: [], lista: [], recarregar: 5, volume: 0.5 },
	messages: { 'acao-reverter': 'Desfazer' }
};
```

## Modo de demonstração

`src/Atalaia-demo.js`: uma wiki de mentira, em memória, para experimentar e treinar sem tocar na wiki. Liga com `?atalaiademo=1` na página do Atalaia (também sem login; há um atalho nas Preferências) ou com `window.atalaiaConfig = { demo: true }`. `atalaia.api.get`/`postWithToken` passam a responder dela, as preferências não são gravadas e a integração com o Ronda fica desligada (os módulos dele usariam a wiki de verdade).

- Cinco edições de exemplo logo de início e mais uma a cada 6 segundos: vandalismo, branqueamento, testes, remoção, spam, página nova, boas edições.
- Usuários com histórico: avisos anteriores (uma conta já no nível 3, para ver a sugestão de bloqueio), bloqueios, edições revertidas, filtro de abusos e uma conta bloqueada em outras wikis.
- As ações gravam nela: reverter cria a versão nova, avisar sobe o nível, bloquear aparece no bloco Usuário, a ER marca a página. O diff é gerado por linhas, com o trecho trocado realçado.

## Para desenvolvedores

O Atalaia expõe `window.atalaia` e dispara os hooks `atalaia.ready` (depois de iniciar), `atalaia.app` (tela montada), `atalaia.item` (edição mostrada, ou `null`) e `atalaia.feito` (algo foi gravado: `{ tipo, titulo, usuario, revid, detalhe, horario }`).

| Função | Uso |
|---|---|
| `atalaia.iniciar()` | Busca os direitos e, na página certa, monta a tela (idempotente) |
| `atalaia.montar( 'tela' \| 'faixa', [$alvo] )` / `atalaia.desmontar()` | Monta/desmonta a tela |
| `atalaia.registrarAcao( acao )` / `atalaia.acao( id )` | Ações da barra |
| `atalaia.fila.parametros / normalizar / pontuar / passa / conferir / diff / Fila / Consulta` | Filas |
| `atalaia.filtros.carregar / salvar / ler / avaliar / verificar / completar / ativos / dialogo` | Filtros de edições |
| `atalaia.perfil.calcular / avisos` | Perfil do usuário (bloqueios, revertidas, filtro de abusos) e avisos recebidos |
| `atalaia.blocos.registrar / arranjo / menu / moverParaColuna` | Blocos das colunas laterais |
| `atalaia.reversao.plano / resumo` | Plano e resumo da reversão |
| `atalaia.avisos.anterior / maior / sugerir / montar / resumo / confirmacoes` | Avisos |
| `atalaia.operacoes.reverter / enviarAviso / notificarVandalismo / bloquear / patrulhar / agradecer / boasVindas / desfazer / discussao / perfil / historicoPagina` | Operações na wiki |
| `atalaia.salvarPreferencias( { 'caminho.com.pontos': valor } )` | Grava preferências na conta |
| `atalaia.app.status / depois / proxima / anterior / ignorar / pausar` | O que as ações usam da tela |
