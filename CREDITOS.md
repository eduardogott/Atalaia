# Créditos

## Inspiração

- **[Huggle](https://www.mediawiki.org/wiki/Huggle)** (Petrb, Gurch e colaboradores): a fila ordenada pela pontuação de cada edição, a navegação de uma edição para a próxima, a reversão com aviso no nível seguinte (a tecla **Q**) e a lista branca de usuários.
- **[RTRC — Real-Time Recent Changes](https://meta.wikimedia.org/wiki/User:Krinkle/Tools/Real-Time_Recent_Changes)** (Krinkle): a patrulha ao vivo dentro do próprio wiki, com consultas periódicas à API e filtros (domínio, tipo de conta, não patrulhadas, ORES).
- **[Ronda](https://github.com/eduardogott/Ronda)** (Little Sunshine): a organização do código, das ferramentas de construção e publicação e da documentação; o catálogo de avisos (ids, predefinições, resumos e a marca oculta `ronda-aviso`), o reconhecimento do nível dos avisos anteriores e o plano de reversão rápida, adaptados para cá. O Atalaia foi feito para funcionar junto com ele.
- **[EADtools](https://github.com/eduardogott/EADtools)** e **[AjustesPlus](https://github.com/eduardogott/AjustesPlus)**: a lista única de arquivos (`ferramentas/arquivos.js`) e as ferramentas de verificação e publicação.

## Material de terceiros

- **Ícones:** [`@wikimedia/codex-icons`](https://doc.wikimedia.org/codex/latest/icons/all-icons.html), da Wikimedia Foundation, sob a licença MIT. Os caminhos SVG usados estão copiados em `src/Atalaia-icones.js` (gerado por `ferramentas/gerar-icones.js`).
- **Pontuações de edição:** extensão [ORES](https://www.mediawiki.org/wiki/Extension:ORES) da própria pt.wikipedia, lida pela API do wiki.
- **Aplicativo de desktop:** [Tauri](https://tauri.app/) (MIT/Apache-2.0).

## Licença

O código deste repositório está sob a [licença MIT](LICENSE). Ao ser publicado na Wikipédia, vale também a licença do site (CC BY-SA 4.0), como em qualquer página de lá. Os textos da documentação estão sob a CC BY-SA 4.0.
