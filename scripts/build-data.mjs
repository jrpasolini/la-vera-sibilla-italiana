// Gera js/cards.js (navegador) e worker/cards-data.js (Worker) a partir de data/*.json.
// Fonte única: data/cartas.json e data/tiragens.json. Rode `npm run build:data` após editar.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const deck = JSON.parse(readFileSync(new URL('data/cartas.json', root), 'utf8'));
const spreads = JSON.parse(readFileSync(new URL('data/tiragens.json', root), 'utf8'));

export function browserBundle() {
  return '/* Gerado por scripts/build-data.mjs a partir de data/cartas.json — não edite à mão. */\n' +
    'window.SIBILLA_DATA = ' + JSON.stringify({ ...deck, tiragens: spreads }) + ';\n';
}

function blockText(card, id, lang) {
  const block = card.blocos.find(item => item.id === id);
  if (!block) return '';
  const text = block.texto[lang] ?? block.texto.pt;
  return typeof text === 'string' ? text : '';
}

// O Worker recebe só o necessário para a leitura: nada vindo do cliente substitui isto.
export function workerCards() {
  return deck.cartas.map(card => ({
    id: card.id,
    numero: card.numero,
    consulente: card.consulente,
    naipe: card.naipe,
    nome: card.nome,
    tom: card.tom,
    palavras: card.palavras,
    palavras_invertida: card.palavras_invertida,
    essencia: { pt: blockText(card, 'essencia', 'pt'), en: blockText(card, 'essencia', 'en') },
    essencia_invertida: { pt: blockText(card, 'essencia_invertida', 'pt'), en: blockText(card, 'essencia_invertida', 'en') },
    pessoa: blockText(card, 'pessoa', 'pt'),
    cuidado: blockText(card, 'como_nao_ler', 'pt')
  }));
}

export function workerBundle() {
  return '// Gerado por scripts/build-data.mjs a partir de data/*.json — não edite à mão.\n' +
    'export const CARDS = ' + JSON.stringify(workerCards()) + ';\n' +
    'export const SPREADS = ' + JSON.stringify(Object.fromEntries(Object.entries(spreads).map(([key, value]) => [key, value.posicoes]))) + ';\n';
}

if (import.meta.url === `file://${process.argv[1]}`) {
  writeFileSync(new URL('js/cards.js', root), browserBundle());
  writeFileSync(new URL('worker/cards-data.js', root), workerBundle());
  console.log(`ok: ${deck.cartas.length} cartas, ${Object.keys(spreads).length} tiragens`);
}
