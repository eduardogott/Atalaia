# Como contribuir

Obrigado pelo interesse no Atalaia! Toda ajuda é bem-vinda: relatos de erro, sugestões, revisão de textos e código.

## Relatar um erro ou sugerir algo

- Pelo GitHub: abra uma *issue* descrevendo o que você fez, o que esperava e o que aconteceu (se possível, com a edição que estava na tela e o que apareceu no console do navegador, F12).
- Pela wiki: deixe uma mensagem em [Usuário Discussão:Hyperxzy/Atalaia](https://pt.wikipedia.org/wiki/Usuário_Discussão:Hyperxzy/Atalaia).

Não publique em issues informações privadas de usuários (dados de CheckUser, IPs de contas, e-mails).

## Enviar alterações

1. Leia [docs/desenvolvimento.md](docs/desenvolvimento.md) e rode `npm install`.
2. Crie um branch a partir do `main`. Altere só `src/`, `ferramentas/`, `tests/`, `docs/` e `desktop/`; `wiki/` e `dist/` são gerados.
3. Teste no console da wiki, no modo de simulação (`npm run console` e o pacote `dist/Atalaia-console.js`).
4. Rode `npm run verificar` e `npm test`. Se mexeu na integração, rode os testes com o código do Ronda ao lado (`RONDA_SRC=../ronda/src npm test`).
5. No pull request, descreva a mudança e como testou.

## Convenções

- **Cada ferramenta funciona sozinha.** Nada no Atalaia pode depender do Ronda: a integração fica em `src/Atalaia-ronda.js` e só age quando `window.ronda` existe. Mudanças no Ronda para a integração vão por pull request no repositório dele.
- **Avisos compatíveis com o Ronda:** os mesmos ids, predefinições, resumos e a marca oculta `<!-- ronda-aviso:… -->`. Um aviso novo no catálogo do Atalaia tem de existir, igual, no do Ronda.
- **Interface:** só o jQuery UI 1.9.2 do MediaWiki (`dialog`), controles nativos do HTML e as variáveis de cor do Codex (modo escuro). Ícones só do Codex, por `ferramentas/gerar-icones.js`.
- **Textos:** todo texto da interface vai em `src/Atalaia-mensagens.js` e é usado com `atalaia.msg( 'chave' )`. Conteúdo gravado na wiki (resumos, predefinições) e catálogos ficam fora.
- **Texto vindo da wiki é texto:** títulos, nomes e resumos entram com `.text()`. As exceções são o diff e o `parsedcomment`, que já vêm sanitizados pelo MediaWiki.
- **Idioma:** português, em textos, comentários e mensagens de commit.
- **Estilo:** tabulação para indentar e espaços dentro de parênteses e colchetes, como no código do MediaWiki.
- **Versão e histórico:** toda mudança visível ganha uma entrada no [CHANGELOG.md](CHANGELOG.md).

## Licença

Ao contribuir, você concorda em licenciar o código sob a [MIT](LICENSE) e os textos sob a CC BY-SA 4.0, como descrito em [CREDITOS.md](CREDITOS.md).
