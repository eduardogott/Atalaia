# Atalaia — aplicativo de desktop

Uma janela própria para o Atalaia, feita com [Tauri 2](https://tauri.app/). Ela abre [Especial:Página em branco/Atalaia](https://pt.wikipedia.org/wiki/Especial:Página_em_branco/Atalaia) na pt.wikipedia, com a sua sessão (o login é o da própria wiki, feito dentro da janela), e:

- **carrega o Atalaia sozinho**, sem precisar mexer no common.js (se ele já estiver lá, não carrega duas vezes);
- **carrega o Ronda**, se você ligar *Preferências › Aplicativo de desktop › Carregar também o Ronda*;
- mostra **notificações do sistema** para edições muito suspeitas (*Preferências › Notificação do sistema a partir desta pontuação*);
- lembra o tamanho e a posição da janela;
- abre no navegador padrão tudo o que não for da Wikimedia, e também as ligações que abririam outra aba.

O código do Atalaia é o mesmo da wiki: o aplicativo só injeta o carregador publicado em `Usuário:Hyperxzy/Scripts/Atalaia-loader.js`. Uma atualização do Atalaia na wiki vale na hora, sem reinstalar o aplicativo.

## Segurança

- A janela só navega por `*.wikipedia.org`, `*.wikimedia.org` (inclusive o login unificado), `*.wikidata.org` e `*.mediawiki.org`, por HTTPS.
- A página da wiki só pode pedir ao aplicativo duas coisas ([`capabilities/wiki.json`](src-tauri/capabilities/wiki.json)): notificações e abrir ligações no navegador. Ela não tem acesso a arquivos nem a comandos do sistema.

## Construir

Precisa do [Rust](https://www.rust-lang.org/tools/install), do Node.js e das [dependências do Tauri para o seu sistema](https://tauri.app/start/prerequisites/) (no Linux: `libwebkit2gtk-4.1-dev`, `librsvg2-dev` e `libayatana-appindicator3-dev`).

```sh
cd desktop
npm install
npm run dev      # abre a janela em modo de desenvolvimento
npm run build    # gera os instaladores em src-tauri/target/release/bundle/
```

Testes: `cd src-tauri && cargo test` (a regra de navegação) e, na raiz do repositório, `npm test` (o script injetado, em `tests/desktop.test.js`).

Os instaladores para Windows, macOS e Linux são gerados pelo workflow [`desktop.yml`](../.github/workflows/desktop.yml) a cada tag `v*` e anexados (como rascunho) à versão no GitHub. Eles ainda não são assinados: o Windows e o macOS podem pedir confirmação na primeira abertura.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `src-tauri/src/lib.rs` | A janela, a regra de navegação e os plugins (notificações, abrir ligações, estado da janela) |
| `src-tauri/src/injetar.js` | Executado em cada página da wiki: carrega o Atalaia (e o Ronda) e manda as ligações externas para o navegador |
| `src-tauri/tauri.conf.json` | Nome, identificador, ícones e empacotamento |
| `src-tauri/capabilities/wiki.json` | O que a página da wiki pode pedir ao aplicativo |
| `src-tauri/icons/` | Ícones (provisórios) |
| `src/index.html` | Página mostrada só se a Wikipédia não puder ser aberta |
