# Atalaia

Versão **0.1.7** — veja o [histórico de versões](CHANGELOG.md).

Patrulha de **mudanças recentes em tempo real** para a **Wikipédia em português**, no estilo do [Huggle](https://www.mediawiki.org/wiki/Huggle) e do [RTRC](https://meta.wikimedia.org/wiki/User:Krinkle/Tools/Real-Time_Recent_Changes). Filas ao vivo, em abas e com filtros próprios, ordenadas pela pontuação de cada edição (ORES, idade da conta, avisos e bloqueios anteriores, edições revertidas, filtro de abusos, etiquetas), com o diff, uma barra de ações em ícones (reverter e avisar com os avisos de WP:AU, avisar no nível sugerido, notificar ou bloquear, boa edição, patrulhar, agradecer, ignorar), teclas de atalho e blocos à direita, como os do Huggle: usuário, pontuação, página, contribuições e a sessão, com desfazer.

O Atalaia funciona sozinho e se **integra ao [Ronda](https://github.com/LittSun/Ronda)**: com os dois instalados, os módulos do Ronda viram ícones na barra do Atalaia (ou a própria barra do Ronda fica no lugar dos ícones), o Avisar do Ronda pode substituir o do Atalaia, e a barra do Ronda ganha o botão **Atalaia** (no menu **Complementos**, a partir do Ronda 0.17.8), que abre a fila logo abaixo dela, em qualquer página.

**Estado:** beta (primeira versão).

## Usar

- **Na wiki:** acrescente à sua [common.js](https://pt.wikipedia.org/wiki/Especial:Minha_página/common.js) e abra **[Especial:Página em branco/Atalaia](https://pt.wikipedia.org/wiki/Especial:Página_em_branco/Atalaia)** (também pelo menu Ferramentas):

  ```js
  importScript( 'Usuário:Hyperxzy/Scripts/Atalaia-loader.js' );
  ```

- **No computador:** o [aplicativo de desktop](desktop/README.md) (Tauri) abre a mesma tela numa janela própria, com notificações do sistema, e carrega o Atalaia (e, se quiser, o Ronda) sem precisar mexer no common.js.

A documentação para usuários fica na wiki: **[Usuário:Hyperxzy/Atalaia](https://pt.wikipedia.org/wiki/Usuário:Hyperxzy/Atalaia)** (o texto-fonte está em [docs/documentacao.wiki](docs/documentacao.wiki)). Para experimentar sem gravar nada, use o **modo de demonstração** (`?atalaiademo=1` na página do Atalaia: edições de exemplo, sem tocar na wiki) ou o **modo de simulação** nas preferências (dados reais, nenhuma escrita).

## Desenvolver

```sh
npm install          # Node.js 18 ou mais novo
npm run verificar    # sintaxe, versão, mensagens, ícones e lista de arquivos
npm test             # testes em jsdom (nada sai para a rede)
npm run construir    # verifica, testa e gera wiki/ e dist/
```

O código fica em `src/`; as pastas `wiki/` (o conteúdo de cada página da wiki) e `dist/` (o pacote para o console) são geradas. Para testar sem criar páginas, abra Especial:Página em branco/Atalaia e cole `dist/Atalaia-console.js` no console: ele já vem no modo de simulação.

| Documento | Para quê |
|---|---|
| [docs/desenvolvimento.md](docs/desenvolvimento.md) | Estrutura, comandos, testes, versões, integração contínua, publicação na wiki e o aplicativo de desktop |
| [docs/referencia.md](docs/referencia.md) | Como funciona: fila e pontuação, ações, barra, integração com o Ronda, configuração e API interna |
| [docs/roteiro.md](docs/roteiro.md) | O que já foi feito, o que falta e as decisões |
| [desktop/README.md](desktop/README.md) | O aplicativo de desktop |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Como relatar erros e enviar alterações |

## Créditos e licença

Código sob a [licença MIT](LICENSE); textos e documentação sob a CC BY-SA 4.0. Ícones do [Codex](https://doc.wikimedia.org/codex/) (Wikimedia Foundation, MIT). Detalhes em [CREDITOS.md](CREDITOS.md).

Inspirado no **Huggle** e no **RTRC** (Krinkle). A organização do código, os avisos e a reversão seguem o **Ronda**, de Little Sunshine.
