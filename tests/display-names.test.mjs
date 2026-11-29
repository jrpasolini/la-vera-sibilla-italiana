import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deck, read } from './helpers.mjs';
import * as W from '../worker/core.js';

const CANON = {
  1: 'Conversazione', 11: 'Lo Amante', 12: 'La Amante', 29: 'Alterigia',
  43: 'Malattia', 44: 'Morte', 52: 'Sacerdote',
  53: 'La Consultante Anziana', 54: 'Il Consultante Giovane',
  55: 'La Consultante Giovane', 56: 'Il Consultante Anziano'
};

function foldName(text) {
  return String(text || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}
function nameMatches(nome, query) {
  const q = foldName(query);
  return Boolean(q) && foldName(nome).includes(q);
}

test('o nome exibido é o italiano impresso: string única, sem tradução PT/EN', () => {
  const cards = deck().cartas;
  for (const card of cards) {
    assert.equal(typeof card.nome, 'string', card.id);
    assert.ok(card.nome.trim(), card.id);
    assert.equal(card.nome, card.nome.trim());
    // Nada de objeto { it, pt, en } nem campos traduzidos no registro.
    assert.equal(card.nome_pt, undefined);
    assert.equal(card.nome_en, undefined);
    assert.equal(Object.prototype.hasOwnProperty.call(card, 'nomePt'), false);
  }
  for (const [numero, nome] of Object.entries(CANON)) {
    const card = cards.find(item => item.numero === Number(numero));
    assert.equal(card.nome, nome);
  }
});

test('UI, Worker e bundles usam só card.nome (italiano) — nunca nome.pt/en', () => {
  const files = ['js/app.js', 'worker/core.js', 'js/cards.js', 'worker/cards-data.js', 'scripts/build-data.mjs'];
  const translated = /(?:card|other|significador|item\.card)\.nome\.(?:pt|en|it)\b|(?:card|other|significador|item\.card)\.nome\[/;
  for (const file of files) {
    assert.doesNotMatch(read(file), translated, file);
  }
  assert.match(read('js/cards.js'), /"nome":"Lo Amante"/);
  assert.doesNotMatch(read('js/cards.js'), /"nome":\{"it":/);
});

test('a busca encontra o nome italiano com ou sem acento, e ignora traduções', () => {
  const cards = deck().cartas;
  const byNome = nome => cards.filter(card => nameMatches(card.nome, nome));
  assert.deepEqual(byNome('Lo Amante').map(card => card.nome), ['Lo Amante']);
  assert.deepEqual(byNome('amante').map(card => card.nome), ['Lo Amante', 'La Amante']);
  assert.equal(byNome('Fedelta')[0].nome, 'Fedeltà');
  assert.equal(byNome('fedeltà')[0].nome, 'Fedeltà');
  assert.equal(byNome('Volubilita')[0].nome, 'Volubilità');
  assert.equal(byNome('Consultante Anziana')[0].nome, 'La Consultante Anziana');
  assert.equal(byNome('O Enamorado').length, 0);
  assert.equal(byNome('A Consulente Jovem').length, 0);
  // A implementação da UI é a mesma destas funções.
  assert.match(read('js/app.js'), /normalize\('NFD'\)\.replace\(\/\\p\{M\}\/gu/);
  assert.match(read('js/app.js'), /function nameMatches/);
});

test('a resposta validada da IA devolve o nome italiano, também no modo EN', () => {
  const body = { tipo: 'uma', idioma: 'en', pergunta: 'Tone of the day?', cartas: [{ id: 'lo-amante' }] };
  const payload = W.validatePayload(body);
  assert.equal(payload.cartas[0].nome, 'Lo Amante');
  const reading = W.validateReading({
    titulo: 'A line', abertura: 'The cards speak.',
    cartas: [{ posicao: 'x', carta: 'The Lover (he)', interpretacao: 'Passion in view.' }],
    combinacoes: [], sintese: 'Follow the heart.', conselho: 'Look closely.'
  }, payload);
  assert.equal(reading.cartas[0].carta, 'Lo Amante');
  const user = W.buildMessages(payload)[1].content;
  assert.match(user, /Lo Amante/);
  assert.doesNotMatch(user, /The Lover|O Enamorado/);
});
