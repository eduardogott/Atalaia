# Histórico de versões

O número da versão fica em `atalaia.version` (em `src/Atalaia-core.js`) e no `package.json`, e aparece na dica do nome "Atalaia" no topo da tela.
Esquema: `0.MENOR.CORREÇÃO` até a versão 1.0. Veja como subir a versão em [docs/desenvolvimento.md](docs/desenvolvimento.md#versões).

## 0.1.9 — 10/12/2026
- **Filtros de edições**, por expressões regulares, no estilo do [wikifilters](https://github.com/eduardogott/wikifilters): cada filtro tem as suas condições (título, resumo, usuário, etiquetas e o **texto acrescentado ou removido** pela edição, com domínios, grupos isentos e um limite de edições) e as suas ações: **ocultar** (a edição não entra na fila), **destacar** com uma cor, **fixar no topo** (é a próxima a abrir), **tocar um som** (bipe, bipe duplo, alarme, suave ou um arquivo de áudio) e **notificação do sistema**. Valem para todas as filas, depois dos filtros de cada fila.
- Os filtros ficam numa página JSON da wiki, **Usuário:<você>/Atalaia-filtros.json**, editada à mão ou pelo novo botão **Filtros de edições** do topo (lista, editor com teste na edição aberta, edição em JSON). Dá para seguir as listas de outras pessoas (só leitura; cada filtro pode ser desligado só para você). As páginas são relidas a cada 5 minutos.
- O diff só é baixado para os filtros que olham o texto e para as edições que já passaram nas outras condições deles; é o mesmo diff (em cache) que a tela mostra. Essas edições entram na fila assim que o texto chega, e a primeira a abrir continua sendo a mais suspeita do lote.
- A demonstração traz três filtros de exemplo (sites de apostas, gritaria em maiúsculas e correções ortográficas ocultadas).

## 0.1.8 — 06/12/2026
- **Botão Atalaia no menu Complementos do Ronda**: com o Ronda 0.17.8 ou mais novo, o carregador registra o botão com `ronda.addons.add` (origem "Atalaia"), e ele passa a ficar no menu **Complementos** da barra, em vez de entre os botões do Ronda. Com um Ronda anterior, continua como antes (`registerModule` + `refreshToolbar`).
- Na tela do Atalaia, os complementos do Ronda (de outras ferramentas) não viram ícones da barra, como já acontecia com o botão Atalaia.

## 0.1.7 — 06/12/2026
- **Visual no Codex**, o sistema de design da Wikimedia: cores, fontes, tamanhos, cantos, bordas e sombras passam a ser os tokens do Codex (modo claro e escuro), e os componentes seguem os do Codex: botões (normal, principal azul, destrutivo vermelho, discretos só com ícone), campos de texto, listas de seleção e caixas de seleção, abas, chips (pílulas), mensagens de estado com ícone, menus, dicas e diálogos (título grande, ações à direita, a principal por último). Rótulos em negrito e em caixa de frase, sem caixa alta. O diff usa as cores dos diffs da wiki.
- Celular: a fila não fica mais por cima da barra de ícones; a tela vira uma coluna só, que rola.

## 0.1.6 — 02/12/2026
- A integração passa a seguir o **Ronda oficial ([LittSun/Ronda](https://github.com/LittSun/Ronda))**: a API de integração entra no Ronda **0.16.0** (antes, 0.7.25, numa cópia desatualizada). A barra do Ronda dentro do Atalaia precisa do 0.16.0 ou mais novo.
- O CI baixa o Ronda do LittSun/Ronda; enquanto a integração não estiver no main de lá, usa o ramo do pull request.

## 0.1.5 — 02/12/2026
- **Integração com o Ronda 0.7.25**: o que os botões do Ronda gravam na tela do Atalaia (reversão da edição em análise, aviso na discussão do usuário) entra na Sessão, com "(pelo Ronda)", nas estatísticas do rodapé e na sugestão de proteção, pelo novo hook `ronda.saved`. O Atalaia continua na mesma edição, já que o Ronda pode seguir com o Avisar.
- O **Reverter do Ronda** (ícone) passa pela mesma confirmação das contas de confiança.
- O CI baixa o Ronda e roda os testes com o código real dele; com um Ronda sem a API de integração, esses testes são pulados.

## 0.1.4 — 02/12/2026
- **Bloqueios de menos de 1 hora não contam** (nem na pontuação, nem na contagem do bloco Usuário): pela duração pedida ou porque foram desfeitos antes disso, já que costumam ser erros corrigidos (`pontuacao.bloqueioMinimo`, em minutos).
- **Contas de confiança descontam pontos**: autoconfirmado estendido −10, autorrevisor −25, reversor ou eliminador −30, administrador ou burocrata −40; vale só o grupo que desconta mais (`pontuacao.grupos`).
- **Blocos sempre cabem na coluna**: as alturas viraram proporções, então os blocos ocupam a coluna inteira e não passam do fim da janela; quando um bloco muda de lado, os que ficam crescem para ocupar o espaço. Arrastar uma divisória mexe só nos dois blocos vizinhos. Alturas salvas antes viram as proporções.

## 0.1.3 — 02/12/2026
- **Bloqueios anteriores pesam pela idade**: menos de 7 dias +40, de 7 a 30 dias +25, de 30 a 90 dias +15, de 90 dias a 1 ano +10, mais de 1 ano 0 (antes, +10 cada). Contam os 3 que valem mais, um por linha no bloco Pontuação ("bloqueado há 20 dias"). O bloqueio em vigor não conta de novo como anterior (`pontuacao.bloqueiosAnteriores`).

## 0.1.2 — 02/12/2026
- **Sem IPs nem contas temporárias** nas filas de fábrica e nos filtros: a pt.wikipedia não tem mais edições de IPs, e as contas temporárias não editam páginas. A fila "IPs e novatos" virou **Novatos**, e o filtro "De quem" ficou com "todos" ou "só contas novas" (filas salvas com os filtros antigos passam a valer como "todos"). A demonstração usa contas novas no lugar de IPs.
- **Confirmação ao reverter contas de confiança**: autorrevisores, reversores e administradores. Para administradores, só ao reverter outro administrador (`revert.confirmarGrupos`, `revert.confirmarGruposAdmin`).
- **Sugestão de proteção**: depois de reverter, se a página teve 3 reversões em 24 horas (contando a sua; `protecao.reversoes` e `protecao.horas`) e não está protegida, uma notificação leva a Wikipédia:Pedidos/Proteção (administradores: direto para proteger). O bloco Página mostra a contagem.
- **Estatísticas no rodapé**: revertidas e avisos de hoje e dos últimos 7 dias, com um gráfico pequeno por dia (guardados no navegador).

## 0.1.1 — 02/12/2026
- **Blocos dos dois lados**: qualquer bloco pode ir para a coluna da esquerda ou da direita (arrastando o título ou pela seta do cabeçalho), e a **Fila virou um bloco** (começa à esquerda, não fecha). A coluna sem blocos some e, ao arrastar, vira uma área para soltar; as duas colunas mudam de largura.
- **Fila ao vivo**: consulta a cada **15 segundos** por padrão (ajustável nas Preferências), também com uma edição aberta. A ordem padrão passou a ser **por horário**, com as novas no topo e destacadas por alguns segundos (`fila.ordem`; cada fila ainda pode ordenar pela pontuação). A lista não volta ao topo sozinha se você a rolou.
- O atalho de pausar a fila passou de Espaço para **Z** (o Espaço rolava a página e pausava a fila sem querer). Atalhos não disparam com um menu aberto.
- **Diálogos cabem na tela**, também com zoom no navegador: o conteúdo rola e os botões ficam à vista (editor de fila, Preferências, Personalizar e os demais).
- **Sem ligaduras**: nenhum caractere é juntado pela fonte, então `==` (nível de seção), `->`, `!=` e afins aparecem como digitados.

## 0.1.0 — 01/12/2026
Primeira versão.
- **Tela própria** em [Especial:Página em branco/Atalaia](https://pt.wikipedia.org/wiki/Especial:Página_em_branco/Atalaia), que ocupa a janela inteira, como um aplicativo: a fila à esquerda (duas linhas por edição, com uma faixa de cor pelo risco) e, à direita, a ficha da edição com pílulas (bytes, ORES, risco, nível de aviso), a barra de ícones e o diff, lado a lado ou unificado. Rodapé com os totais da sessão. Visual próprio, claro ou escuro (automático, como na wiki, ou escolhido no botão de tema), também nos diálogos.
- **Fila ao vivo**: as mudanças recentes são consultadas a cada 8 segundos pela API do próprio wiki, com as pontuações do ORES. Cada edição ganha uma **pontuação** (dano e má-fé pelo ORES, IP ou conta nova, avisos já recebidos, remoção grande, etiquetas como branqueamento) e a fila sai da mais suspeita para a menos, como no Huggle, ou da mais recente para a mais antiga, como no RTRC. Edições seguidas do mesmo usuário na mesma página viram uma entrada só, com o diff acumulado.
- **Várias filas, em abas**: Mudanças recentes, IPs e novatos, Páginas novas e Páginas vigiadas, e quantas mais você criar. Cada uma com os seus filtros: fonte, domínios, não patrulhadas, sem as autopatrulhadas, tipo de conta, grupos incluídos ou excluídos (ex.: só *extendedconfirmed*), número de edições, idade da conta, ORES mínimo, bytes, etiquetas e títulos.
- **Conferência ao abrir**: se alguém já editou a página depois (por exemplo, já reverteu), a edição é pulada. Edições seguidas do mesmo usuário viram um diff só, inclusive as anteriores à fila.
- **Avisos de [WP:AU](https://pt.wikipedia.org/wiki/Wikipédia:Lista_de_predefinições/Mensagens_para_usuários)**: os avisos por níveis e os de nível único da lista oficial, agrupados como lá, com as boas-vindas ({{subst:bv}}) junto do primeiro aviso. **Reverter e avisar…** (tecla E) abre a lista: escolha o aviso (teclas 1–9), e o Atalaia reverte e avisa no nível seguinte da série.
- **Sugestão de bloqueio**: ao avisar quem já recebeu o último aviso, o Atalaia sugere bloquear (com o direito; com os limites de reversor) ou notificar o vandalismo. O bloqueio pode notificar na discussão com a mesma série ("b").
- **Propor eliminação rápida** (tecla D): só as regras de WP:ER que valem para o domínio da página, num menu; marca a página, avisa o criador (Aviso-ER ou Aviso-ER-novato) e tem o atalho Detectar VDA.
- **Modo de demonstração** (`?atalaiademo=1`, ou pelas Preferências): uma wiki de mentira com edições de exemplo chegando, para experimentar e treinar sem gravar nada na Wikipédia, também sem login.
- **Bloco Usuário › Outras wikis**: trava global, bloqueios globais e as wikis em que a conta está bloqueada, com prazo e motivo. Também entram na pontuação.
- **Boa edição** (tecla A): patrulha e agradece; opcionalmente, dá boas-vindas a contas novas.
- **Blocos à direita**, como os painéis do Huggle, que abrem, fecham, recolhem, mudam de altura, de ordem e de largura: **Usuário** (bloqueios atuais e anteriores, edições revertidas, filtro de abusos, avisos recentes, que também entram na pontuação), **Pontuação** (cada parcela), **Página** (proteção e últimas edições), **Contribuições** e **Sessão** (o que você fez, com desfazer).
- **Ações**: reverter vandalismo e avisar (com a reversão rápida, para quem tem o direito), reverter, reverter de boa-fé (com motivo), avisar (com o nível sugerido), notificar vandalismo, marcar como patrulhada, agradecer, ignorar o usuário (lista branca), anterior/próxima e atalhos para a página, o histórico e as contribuições.
- **Barra personalizável**: escolha quais ícones aparecem, a ordem, se mostram o nome e as teclas de atalho (Q, R, G, W, V, P, T, I, ← e → por padrão; Z pausa a fila).
- **Avisos compatíveis com o Ronda**: os mesmos resumos e a mesma marca oculta; o nível de um aviso deixado por uma ferramenta é reconhecido pela outra.
- **Integração com o Ronda**: com o Ronda instalado, os módulos dele viram ícones na barra do Atalaia; a barra pode ser a do próprio Ronda; o Avisar do Ronda pode ser usado no lugar do diálogo do Atalaia; e, nas outras páginas, a barra do Ronda ganha o botão **Atalaia**, que abre a fila numa faixa logo abaixo dela.
- **Preferências** salvas na conta, **modo de simulação** e notificação do sistema para edições muito suspeitas.
- **Aplicativo de desktop** (Tauri), que abre a tela cheia numa janela própria e carrega o Atalaia (e, se quiser, o Ronda) sem precisar mexer no common.js.
