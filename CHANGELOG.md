# Histórico de versões

O número da versão fica em `atalaia.version` (em `src/Atalaia-core.js`) e no `package.json`, e aparece na dica do nome "Atalaia" no topo da tela.
Esquema: `0.MENOR.CORREÇÃO` até a versão 1.0. Veja como subir a versão em [docs/desenvolvimento.md](docs/desenvolvimento.md#versões).

## 0.1.0 — 01/12/2026
Primeira versão.
- **Tela própria** em [Especial:Página em branco/Atalaia](https://pt.wikipedia.org/wiki/Especial:Página_em_branco/Atalaia), que ocupa a janela inteira, como um aplicativo: a fila à esquerda (duas linhas por edição, com uma faixa de cor pelo risco) e, à direita, a ficha da edição com pílulas (bytes, ORES, risco, nível de aviso), a barra de ícones e o diff, lado a lado ou unificado. Rodapé com os totais da sessão. Visual próprio, claro ou escuro (automático, como na wiki, ou escolhido no botão de tema), também nos diálogos.
- **Fila ao vivo**: as mudanças recentes são consultadas a cada 8 segundos pela API do próprio wiki, com as pontuações do ORES. Cada edição ganha uma **pontuação** (dano e má-fé pelo ORES, IP ou conta nova, avisos já recebidos, remoção grande, etiquetas como branqueamento) e a fila sai da mais suspeita para a menos, como no Huggle, ou da mais recente para a mais antiga, como no RTRC. Edições seguidas do mesmo usuário na mesma página viram uma entrada só, com o diff acumulado.
- **Ações**: reverter vandalismo e avisar (com a reversão rápida, para quem tem o direito), reverter, reverter de boa-fé (com motivo), avisar (com o nível sugerido), notificar vandalismo, marcar como patrulhada, agradecer, ignorar o usuário (lista branca), anterior/próxima e atalhos para a página, o histórico e as contribuições.
- **Barra personalizável**: escolha quais ícones aparecem, a ordem, se mostram o nome e as teclas de atalho (Q, R, G, W, V, P, T, I, ← e → por padrão; Espaço pausa a fila).
- **Avisos compatíveis com o Ronda**: os mesmos resumos e a mesma marca oculta; o nível de um aviso deixado por uma ferramenta é reconhecido pela outra.
- **Integração com o Ronda**: com o Ronda instalado, os módulos dele viram ícones na barra do Atalaia; a barra pode ser a do próprio Ronda; o Avisar do Ronda pode ser usado no lugar do diálogo do Atalaia; e, nas outras páginas, a barra do Ronda ganha o botão **Atalaia**, que abre a fila numa faixa logo abaixo dela.
- **Preferências** salvas na conta, **modo de simulação** e notificação do sistema para edições muito suspeitas.
- **Aplicativo de desktop** (Tauri), que abre a tela cheia numa janela própria e carrega o Atalaia (e, se quiser, o Ronda) sem precisar mexer no common.js.
