# La Vera Sibilla Italiana

PWA de cartomancia italiana da **Vera Sibilla**: 52 cartas em quatro naipes e 4 cartas de consulente, tiragens de **1, 2, 3, 5 e 7 cartas** com **significador** opcional, fichas completas em português (EN parcial) e leitura por IA no Worker próprio **`sibilla-ai`** (Gemma → Llama, narração ElevenLabs). Projeto irmão do [pocket-oracle](https://github.com/jrpasolini/pocket-oracle), de quem herda a arquitetura.

> Entretenimento e reflexão. Nenhuma carta prevê morte, doença ou acidente — nem a Morte, nem a Doença. Para saúde, direito e finanças, procure profissionais.

## O que tem

- **Baralho canônico:** edição Modiano (Trieste). Valem os nomes, a numeração e as legendas impressas (ex.: 29 *Alterigia*, 11 *Lo Amante*, 12 *La Amante*). Os nomes das cartas aparecem sempre em italiano, como no baralho; o restante do app está em português. As 4 consulentes podem ser sorteadas, sempre direitas; o significador escolhido é reservado. Nas tiragens de 5 e 7 a escolha é opcional.
- **Fichas com origem marcada:** cada bloco traz `origem: tradicao | curadoria` e um selo — **lacre vermelho = Tradição** (legenda impressa, Vera Sibilla clássica, estações, vizinhas), **selo dourado = Curadoria** (cena, essência, áreas, conselho, «como não ler»). Divergências entre o baralho impresso e a Vera Sibilla clássica aparecem com o selo «divergência»; vale o nome impresso.
- **Diritto e Rovescio** padrão, Solo Diritto opcional.
- **Tom da carta** (Favorável / Neutra / Desafiadora) em vez de sim/não. O tom em si (ex.: o tom geral da tiragem) aparece no masculino: favorável, neutro, desafiador.
- Estações por naipe (tradição popular). Sem associações astrológicas de elementos ou signos por naipe na interface. Sem cristais, ervas, cabala nem loteria (os números do Lotto impressos na carta ficam fora do app).
- Visual «Ottocento italiano», temas Giorno (claro) e Sera (escuro), contraste AA testado; leitura em voz alta do navegador; PWA offline.

## Estrutura

```
index.html, manifest.json, sw.js     PWA estática, sem build, caminhos relativos
css/styles.css                       tokens de cor (AA), selos, layout
js/config.js                         URL do Worker (vazia = IA desligada)
js/cards.js                          GERADO a partir de data/ (não editar)
js/i18n.js, js/app.js, js/accessibility.js
data/cartas.json                     FONTE ÚNICA das 56 fichas
data/tiragens.json                   posições das tiragens 1/2/3/5/7
images/cards, images/thumbs          WebP (cartas ~270–540 px, miniaturas 200 px)
fonts/                               Cormorant, Cinzel, Pinyon (WOFF subset) e Lora (TTF) — OFL
cloudflare-worker.js                 entrada do Worker sibilla-ai
worker/core.js                       lógica testada (CORS, rate limit, cascata, HMAC, prompt)
worker/cards-data.js                 GERADO: dados canônicos que o Worker usa
wrangler.toml                        sem segredos
scripts/build-data.mjs               gera js/cards.js e worker/cards-data.js
scripts/render-build.sh              copia o site para dist/ (Render ou host estático)
tests/*.test.mjs                     node:test
```

## Como rodar

```bash
npm test                 # node:test, sem dependências
npm run build:data       # após editar data/*.json
npm run serve            # http://localhost:8000
```

## Deploy (não feito — aguarda revisão)

Ver [DEPLOY.md](DEPLOY.md).

## Licenças

- **Código:** MIT (ver `LICENSE`).
- **Arte das cartas:** o baralho Modiano (Trieste) e as legendas impressas têm **direitos próprios** dos respectivos titulares; usados com autorização do autor do projeto e **não** cobertos pela licença MIT. Ver `NOTICE`.
- **Fontes:** SIL Open Font License 1.1 (`fonts/OFL-*.txt`).

---

## English (short)

Italian cartomancy PWA (Vera Sibilla, Modiano edition): 52 cards + 4 querent cards, 1/3/5-card spreads with optional significator, Portuguese card notes (partial English), tradition/curation seals on every text block, and an AI reading through the `sibilla-ai` Cloudflare Worker. The code is MIT; **the card art has its own rights** and is not MIT-licensed. Run `npm test` and `npm run serve`.

## Referências e limites

- Sofia Rito, *Segredos do Baralho Vera Sibilla Italiana*, ISBN 978-989-564-498-8, pp. 15–16 e 20–28; Settenaria consta no índice (p. 182), capítulo indisponível na amostra.
- Samanta Madeo (2018), *Vera Sibilla Italiana & Gypsy Oracle Cards*, ISBN 9798605848004, PDF pp. 123–125 (combinação), 127/129 (3/5), 136–137 (significador). As duas obras tratam de 52 cartas. Comparação inicial nas três primeiras fichas; demais pendentes de revisão individual.
- Settenaria: centro e espelhos, variante própria baseada em https://it.scribd.com/document/905794068/Le-Sibille-Di-Cristina-Metodi-Di-Lettura-2 e https://www.thewitchcraft.it/come-si-leggono-le-sibille. Não corresponde necessariamente ao método de Rito.
- A inclusão das quatro cartas especiais e duas cartas é curadoria própria. Não distribuir os PDFs. Prioridade às legendas Modiano; avessos são sínteses próprias das legendas.

### Consulta e interpretação por IA

A pergunta é opcional para o sorteio local. Sem texto, o resultado apresenta exclusivamente a leitura tradicional e não oferece nem chama a IA. Com pergunta escrita, o consulente pode solicitar a interpretação contextual pelo botão da Sibilla. O endpoint `/interpretar` exige pergunta não vazia (HTTP 400 antes de inferência); a síntese responde ao tema específico em termos de tendências simbólicas, sem garantias. O sorteio e as fichas continuam locais.

### Áudio da interpretação

A interpretação bem-sucedida é mantida em memória na consulta; cliques concorrentes não geram outra interpretação. A narração ElevenLabs é solicitada uma única vez por interpretação (sem repetição automática em caso de falha). O MP3 recebido fica em memória via Blob URL: reprodução, pausa, repetição e download reutilizam esse mesmo arquivo, inclusive após alternar o idioma ou consultar fichas. Uma nova tiragem libera a URL e interrompe o áudio anterior. Nenhuma pergunta ou gravação é persistida pelo aplicativo. A proteção de cliques é local à sessão do navegador; o Worker mantém seus limites de frequência.
