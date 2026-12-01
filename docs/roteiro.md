# Atalaia — roteiro

## Feito na 0.1

A tela cheia em Especial:Página em branco/Atalaia e a faixa na barra do Ronda; a fila ao vivo com pontuação; reverter (rollback ou desfazer), reverter de boa-fé, avisar com o nível sugerido, notificar vandalismo, patrulhar, agradecer, ignorar e navegar; a barra de ícones personalizável, com teclas de atalho; a integração com o Ronda (módulos como ícones, barra do Ronda, Avisar do Ronda, botão Atalaia); preferências na conta; simulação; notificação do sistema; e o aplicativo de desktop (Tauri).

Depois, ainda na 0.1: proposta de eliminação rápida com as regras do domínio, modo de demonstração, bloqueios em outras wikis no bloco Usuário, várias filas com filtros, conferência ao abrir e edições compactadas, avisos de WP:AU com "Reverter e avisar", sugestão de bloqueio, boa edição e os blocos da direita.

## Decisões

- **Wiki e desktop com o mesmo código.** O aplicativo de desktop é uma janela que abre a página do Atalaia na wiki, com o login da própria wiki, e injeta o carregador. Um aplicativo independente (OAuth e interface própria) duplicaria toda a lógica e a integração com o Ronda.
- **Tauri** em vez de Electron: instaladores pequenos, o WebView do sistema e permissões explícitas para a página da wiki (só notificações e abrir ligações).
- **API do wiki em vez do EventStreams**, por causa da política de segurança (CSP) da pt.wikipedia e porque a API já traz o ORES e o estado de patrulha. O atraso é de poucos segundos.
- **Pontuação explicável.** A ficha mostra os motivos da pontuação de cada edição.
- **Avisos iguais aos do Ronda**, para que o nível seja reconhecido entre as duas ferramentas. O catálogo do Atalaia é menor; o completo fica no Ronda.
- **Ações do Ronda desligadas por padrão** na barra de ícones, para não encher a barra; a pessoa escolhe quais quer.
- **Nada automático sem a pessoa.** A fila só avança e as ações só rodam por clique ou tecla; o aviso automático depois de reverter vandalismo pode ser desligado.

## A fazer

- Testar com usuários reais na pt.wiki (o ambiente de desenvolvimento não alcançou a API ao vivo) e calibrar os pesos da pontuação.
- Contas temporárias: conferir os nomes e os filtros (`rcshow=anon`) quando a pt.wiki as ativar por completo.
- Fila compartilhada: marcar no wiki (ou entre patrulheiros) o que já está sendo revisto, como o Huggle faz, para duas pessoas não reverterem a mesma edição.
- Mais fontes de fila: uma categoria e o registro do filtro de abusos (`list=abuselog`).
- Blocos novos: diff da página com outras línguas, ORES por edição do usuário, notas pessoais sobre usuários.
- Avisos de nível 4 / "último aviso" quando o catálogo da comunidade os tiver.
- Aplicativo de desktop: atalhos globais do sistema, ícone na bandeja com a contagem da fila, assinatura de código dos instaladores e atualização automática.
- Interface em outras línguas e outras wikis (as mensagens já estão separadas; falta tirar o que é específico da pt.wiki do catálogo).
