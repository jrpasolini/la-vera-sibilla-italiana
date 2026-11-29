import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, spreads, exists } from './helpers.mjs';

const data = deck();
const cards = data.cartas;

test('56 cartas: 52 em quatro naipes de 13 e 4 consulentes', () => {
  assert.equal(cards.length, 56);
  assert.deepEqual(cards.map(card => card.numero), Array.from({ length: 56 }, (_, i) => i + 1));
  for (const suit of ['cuori', 'quadri', 'fiori', 'picche']) assert.equal(cards.filter(card => card.naipe === suit).length, 13, suit);
  assert.deepEqual(cards.filter(card => card.consulente).map(card => card.numero), [53, 54, 55, 56]);
});

test('numeração e nomes canônicos do baralho fornecido', () => {
  const byNumber = Object.fromEntries(cards.map(card => [card.numero, card]));
  assert.equal(byNumber[29].nome, 'Alterigia');
  assert.equal(byNumber[11].nome, 'Lo Amante');
  assert.equal(byNumber[12].nome, 'La Amante');
  assert.equal(byNumber[1].nome, 'Conversazione');
  assert.equal(byNumber[52].nome, 'Sacerdote');
  assert.equal(byNumber[53].nome, 'La Consultante Anziana');
  assert.equal(byNumber[55].nome, 'La Consultante Giovane');
  assert.equal(byNumber[14].naipe, 'quadri');
  assert.equal(byNumber[27].naipe, 'fiori');
  // Índices do canto como impressos (31 traz 7♣ e 33 traz 5♣).
  assert.equal(byNumber[31].posto.codigo, '7');
  assert.equal(byNumber[33].posto.codigo, '5');
});

test('ids únicos e imagens otimizadas presentes', () => {
  assert.equal(new Set(cards.map(card => card.id)).size, 56);
  for (const card of cards) {
    assert.ok(exists(`images/cards/${card.imagem}.webp`), card.imagem);
    assert.ok(exists(`images/thumbs/${card.imagem}.webp`), card.imagem);
  }
});

test('todo bloco tem origem tradicao|curadoria e texto em PT', () => {
  for (const card of cards) {
    assert.ok(card.blocos.length >= 4, card.id);
    for (const block of card.blocos) {
      assert.ok(['tradicao', 'curadoria'].includes(block.origem), `${card.id}/${block.id}`);
      assert.ok(block.texto && block.texto.pt, `${card.id}/${block.id} sem PT`);
    }
  }
});

test('fichas completas das 52 cartas', () => {
  const required = ['legenda', 'cena', 'essencia', 'areas', 'tempo', 'conselho'];
  for (const card of cards.filter(item => !item.consulente)) {
    const ids = card.blocos.map(block => block.id);
    for (const id of required) assert.ok(ids.includes(id), `${card.id} sem ${id}`);
    const areas = card.blocos.find(block => block.id === 'areas').texto.pt;
    for (const key of ['amor', 'trabalho', 'casa']) assert.ok(areas[key]?.length > 10, `${card.id} área ${key}`);
    assert.ok(['favoravel', 'neutro', 'desafiador'].includes(card.tom), card.id);
    assert.ok(card.impresso.diritto && card.impresso.rovescio, card.id);
    assert.ok(card.palavras.en.length && card.palavras_invertida.en.length, card.id);
    assert.ok(card.blocos.find(block => block.id === 'essencia').texto.en, `${card.id} sem resumo EN`);
  }
});

test('divergências levam o selo e as vizinhas apontam para cartas existentes', () => {
  const ids = new Set(cards.map(card => card.id));
  const divergent = cards.flatMap(card => card.blocos.filter(block => block.id === 'divergencia'));
  assert.ok(divergent.length >= 8);
  assert.ok(divergent.every(block => block.divergencia === true));
  for (const card of cards) for (const block of card.blocos.filter(item => item.id === 'vizinhas')) {
    assert.ok(block.vizinhas.length > 0);
    for (const id of block.vizinhas) assert.ok(ids.has(id), `${card.id} → ${id}`);
  }
});

test('cartas sensíveis trazem «como não ler» e nenhum texto curado prevê morte ou doença', () => {
  for (const id of ['morte', 'malattia', 'dottore', 'vedovo', 'vedova', 'disgrazia', 'prigione']) {
    const card = cards.find(item => item.id === id);
    assert.ok(card.blocos.some(block => block.id === 'como_nao_ler'), id);
  }
  const curated = cards.flatMap(card => card.blocos.filter(block => block.origem === 'curadoria')).map(block => JSON.stringify(block.texto)).join(' ');
  assert.doesNotMatch(curated, /\b(vai|ir[aá])\s+(morrer|adoecer)\b|\bmorrer[aá]\b/i);
});

test('sem cristais, ervas, cabala, planetas nem loteria visível', () => {
  const text = JSON.stringify(cards.map(card => card.blocos));
  assert.doesNotMatch(text, /cristal|cristais|ervas|cabal|planeta|aromaterapia/i);
  assert.doesNotMatch(text, /\btar[ôo]t?\b|arcano/i);
});

test('estações por naipe e leitura moderna rotulada', () => {
  const seasons = Object.fromEntries(data.naipes.map(suit => [suit.id, suit.estacao_pt]));
  assert.deepEqual(seasons, { cuori: 'primavera', quadri: 'inverno', fiori: 'verão', picche: 'outono' });
});

test('tiragens 1/2/3/5/7', () => {
  const s = spreads();
  assert.deepEqual(Object.fromEntries(Object.entries(s).map(([key, value]) => [key, value.posicoes.length])), { uma: 1, duas: 2, tres: 3, cinco: 5, sete: 7 });
  for (const value of Object.values(s)) for (const position of value.posicoes) assert.ok(position.pt && position.en);
});
