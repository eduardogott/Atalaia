# Atalaia — desenvolvimento

Como o repositório está organizado e como gerar, testar e publicar o Atalaia. Para o funcionamento por dentro, veja [referencia.md](referencia.md).

## Estrutura

| Pasta ou arquivo | Conteúdo |
|---|---|
| `src/Atalaia-loader.js` | Carregador para uso como script de usuário. Na página Especial:Página em branco/Atalaia, carrega tudo e monta a tela; nas demais, só põe o item no menu Ferramentas e o botão Atalaia na barra do Ronda, no menu Complementos com o Ronda 0.17.8 ou mais novo (`ronda.addons.add`), ou direto na barra com os anteriores (o resto é baixado no primeiro clique) |
| `src/Atalaia-mensagens.js` | Todos os textos da interface, por chave. Roda antes do núcleo |
| `src/Atalaia-core.js` | Versão, configuração e preferências (`userjs-atalaia`), mensagens, API (sufixo do resumo, etiqueta, simulação), direitos, ícones, diálogos, registro das ações e a inicialização (`atalaia.iniciar`) |
| `src/Atalaia-icones.js` | **Gerado** por `npm run icones`: os ícones do Codex usados, como SVG |
| `src/Atalaia-catalogo.js` | Avisos (compatíveis com os do Ronda), ordem padrão da barra e teclas de atalho |
| `src/Atalaia-fila.js` | Consulta às mudanças recentes, normalização, pontuação, filtros e a fila |
| `src/Atalaia-filtros.js` | Filtros de edições por expressões regulares: leitura e gravação da página JSON, avaliação (com o texto do diff), ações (ocultar, destacar, fixar, som, notificação) e os diálogos |
| `src/Atalaia-acoes.js` | Reverter, avisar (com o nível sugerido), notificar vandalismo, patrulhar, agradecer, ignorar e navegar; os diálogos dessas ações |
| `src/Atalaia-interface.js` | A tela (cheia ou em faixa): filas em abas e o editor de filas, ficha da edição, barra de ações, diff, teclado, "Personalizar a barra" e preferências |
| `src/Atalaia-blocos.js` | Os blocos das colunas laterais (Fila, Usuário, Pontuação, Página, Contribuições, Sessão) e o arranjo deles |
| `src/Atalaia-demo.js` | Modo de demonstração: wiki de mentira em memória (edições de exemplo, usuários com histórico, diff por linhas) |
| `src/Atalaia-ronda.js` | Integração com o Ronda (só age quando ele está instalado) |
| `src/Atalaia.css` | Estilo no Codex: variáveis `--a-*` com os tokens do Codex (modos claro e escuro) e componentes no formato dos do Codex |
| `ferramentas/` | Lista dos arquivos (`arquivos.js`), verificação, geração das páginas da wiki, pacote de console, carregamento pelo console, publicação e geração dos ícones |
| `tests/` | Testes em Node (`node:test`) e jsdom |
| `desktop/` | Aplicativo de desktop (Tauri 2); veja [desktop/README.md](../desktop/README.md) |
| `wiki/`, `dist/` | **Gerados.** Páginas da wiki (sem comentários, com cabeçalho) e o pacote de console |

Edite só `src/`, `ferramentas/`, `tests/`, `docs/` e `desktop/`. A ordem dos arquivos fica em `ferramentas/arquivos.js`; o carregador e o `carregar-no-console.js` têm a sua cópia, e o `npm run verificar` confere se batem.

## Comandos

Precisa do [Node.js](https://nodejs.org/) 18 ou mais novo: `npm install`.

| Comando | O que faz |
|---|---|
| `npm test` | Testes da fila, das ações, da tela, da integração com o Ronda e do script do aplicativo de desktop (nada sai para a rede) |
| `npm run verificar` | Sintaxe; versão igual no `package.json`, no núcleo e no topo do `CHANGELOG.md`; toda mensagem e todo ícone usados existem; a lista de arquivos bate |
| `npm run wiki` | Gera `wiki/` |
| `npm run console` | Gera `dist/Atalaia-console.js` |
| `npm run construir` | `verificar`, `test`, `wiki` e `console`, nessa ordem |
| `npm run publicar` | Publica na wiki as páginas de `wiki/` que mudaram |
| `npm run icones` | Regera `src/Atalaia-icones.js` (antes: `npm install --no-save @wikimedia/codex-icons`) |

## Testes

| Arquivo | O que cobre |
|---|---|
| `tests/fila.test.js` | Parâmetros da consulta, normalização (ORES, patrulha, contas temporárias, páginas novas), pontuação, filtros, junção de edições seguidas, substituição por edição de outra pessoa, ordem e limite |
| `tests/acoes.test.js` | Plano de reversão, nível de aviso (marcas do Ronda e resumos), texto do aviso igual ao do Ronda, pedido de notificação, rollback × desfazer, reverter e avisar no nível seguinte, notificar depois do terceiro aviso, simulação, preferências |
| `tests/interface.test.js` | Tela só na página certa, fila e diff, navegação, atalhos, ignorar, "Personalizar a barra", aviso de edição desatualizada, preferências |
| `tests/ronda.test.js` | Sem o Ronda; com um Ronda falso (ícones, modo "barra do Ronda", Avisar do Ronda, botão no carregador, faixa); com o código real do Ronda, se ele estiver em `../ronda/src` ou em `RONDA_SRC` |
| `tests/recursos.test.js` | Conferência ao abrir e edições compactadas, filtros finos, "Reverter e avisar" com WP:AU e boas-vindas, sugestão de bloqueio e bloqueio (também com os limites de reversor), boa edição, várias filas e o editor, blocos (perfil na pontuação, sessão com desfazer, fechar, reabrir, reordenar e trocar de coluna, inclusive a Fila) |
| `tests/er-demo.test.js` | Regras de ER por domínio, marca e aviso ao criador, página já marcada; bloqueios em outras wikis no bloco Usuário e na pontuação; modo de demonstração (sem rede, ações gravando nele, nível de aviso subindo) |
| `tests/desktop.test.js` | Script injetado pelo aplicativo de desktop |

O aplicativo de desktop tem também um teste em Rust (`cd desktop/src-tauri && cargo test`).

## Testar na wiki sem criar páginas

O jeito mais rápido de ver a tela funcionando é o **modo de demonstração**: com o Atalaia carregado (por qualquer uma das formas abaixo), abra `Especial:Página_em_branco/Atalaia?atalaiademo=1`. Nada vai para a API.


Nas duas formas, o modo de simulação vem ligado: as leituras vão para a API, nenhuma escrita é enviada.

**A. Pacote único.** Rode `npm run console`, abra [Especial:Página em branco/Atalaia](https://pt.wikipedia.org/wiki/Especial:Página_em_branco/Atalaia), abra o console (F12), cole o conteúdo de `dist/Atalaia-console.js` e pressione Enter.

**B. Arquivos do seu computador.** Na pasta `src/`, rode `python3 -m http.server 8000` e cole `ferramentas/carregar-no-console.js` no console. A cada alteração, basta colar de novo.

Para testar a integração, carregue antes o Ronda do mesmo jeito (o `dist/Ronda-console.js` dele).

## Versões

1. Suba o número em `version` (`src/Atalaia-core.js`), no `package.json`, em `desktop/package.json`, `desktop/src-tauri/Cargo.toml`, `desktop/src-tauri/tauri.conf.json` e `desktop/src-tauri/src/injetar.js`.
2. Acrescente a entrada no topo do [CHANGELOG.md](../CHANGELOG.md) e atualize a versão no [README](../README.md).
3. Para marcar uma versão: `git tag v0.1.0 && git push --tags`. O Actions anexa `Atalaia-wiki.zip`, `Atalaia-console.js` e os instaladores do aplicativo de desktop.

Esquema: `0.MENOR.CORREÇÃO` até a 1.0.

## Integração contínua

| Workflow | Quando | O que faz |
|---|---|---|
| [`construir.yml`](../.github/workflows/construir.yml) | Pull request | Verifica, testa e gera; os arquivos ficam na aba *Actions* |
| | Push no `main` | O mesmo, e grava `wiki/` e `dist/` num commit do robô. Publica na wiki só se a variável do repositório `PUBLICAR_NA_WIKI` valer `sim` (ou pelo *Run workflow*) |
| | Tag `v*` | Anexa os arquivos gerados à versão |
| [`desktop.yml`](../.github/workflows/desktop.yml) | Tag `v*` ou *Run workflow* | Testa e compila o aplicativo de desktop para Windows, macOS e Linux e anexa os instaladores à versão (como rascunho) |

Como o robô grava no `main` depois de cada push, rode `git pull --rebase` antes do próximo `git push`.

## Publicar na wiki

Igual ao Ronda e ao AjustesPlus: uma senha de robô em [Especial:BotPasswords](https://pt.wikipedia.org/wiki/Especial:BotPasswords) com "Editar páginas existentes", "Criar, editar e mover páginas" e "Editar o seu CSS/JSON/JavaScript de usuário"; os segredos `WIKI_BOT_USER` (ex.: `Hyperxzy@Atalaia`) e `WIKI_BOT_PASSWORD`; e, de preferência, o ambiente `wiki` com aprovação manual. As páginas de código vão para `Usuário:Hyperxzy/Scripts/` (o carregador por último); o histórico e a documentação, para `Usuário:Hyperxzy/Atalaia` e `/Changelog`, só se a última edição foi da própria publicação.

No computador: `WIKI_BOT_USER=… WIKI_BOT_PASSWORD=… npm run publicar` (com `DRY_RUN=true` para simular).

## Instalação como gadget

1. Crie as páginas `MediaWiki:Gadget-<arquivo>` com o conteúdo de cada arquivo de `wiki/` (exceto o carregador).
2. Em `MediaWiki:Gadgets-definition`, nesta ordem:

   ```
   * Atalaia[ResourceLoader|dependencies=jquery.ui,mediawiki.api,mediawiki.util,mediawiki.user,mediawiki.storage,mediawiki.notification,mediawiki.diff.styles]|Atalaia-mensagens.js|Atalaia-core.js|Atalaia-icones.js|Atalaia-catalogo.js|Atalaia-fila.js|Atalaia-filtros.js|Atalaia-acoes.js|Atalaia-interface.js|Atalaia-blocos.js|Atalaia-demo.js|Atalaia-ronda.js|Atalaia.css
   ```

3. Crie `MediaWiki:Gadget-Atalaia` com a descrição exibida nas preferências. O Atalaia inicia sozinho quando o documento fica pronto; na página Especial:Página em branco/Atalaia, monta a tela.
