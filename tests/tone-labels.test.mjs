import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, read } from './helpers.mjs';
import * as W from '../worker/core.js';

test('dados: o tom é favoravel, neutro ou desafiador — sem ambíguo', () => {
  const tones = new Set(deck().cartas.map(card => card.tom));
  assert.deepEqual([...tones].sort(), ['desafiador', 'favoravel', 'neutro', null].sort());
  assert.equal(deck().cartas.filter(card => card.tom === 'neutro').length, 12);
  assert.doesNotMatch(JSON.stringify(deck().cartas.map(card => card.tom)), /ambiguo|ambíguo|ambiguous/);
});

test('UI: na carta, Favorável / Neutra / Desafiadora; no tom (masc.), neutro', () => {
  const src = read('js/i18n.js');
  assert.match(src, /tom_carta_neutro: 'Neutra'/);
  assert.match(src, /tom_carta_desafiador: 'Desafiadora'/);
  assert.match(src, /tom_carta_favoravel: 'Favorável'/);
  assert.match(src, /tom_neutro: 'neutro'/);
  assert.match(src, /tom_carta_neutro: 'Neutral'/);
  assert.match(src, /tom_neutro: 'neutral'/);
  assert.doesNotMatch(src, /ambiguo|ambíguo|ambiguous/);
  const app = read('js/app.js');
  assert.match(app, /tomBadge\(tom, forCard = true\)/);
  assert.match(app, /tomBadge\(dominant, false\)/);
  assert.match(read('css/styles.css'), /\.tom-neutro/);
  assert.doesNotMatch(read('css/styles.css'), /tom-ambiguo/);
});

test('Worker: o prompt fala de carta neutra / tone neutral, nunca ambíguo', () => {
  const payload = W.validatePayload({
    tipo: 'uma', idioma: 'pt', pergunta: 'Tom do dia?', cartas: [{ id: 'denaro' }]
  });
  assert.equal(payload.cartas[0].tom, 'neutro');
  const pt = W.buildMessages(payload);
  assert.match(pt[0].content, /favorável, neutra ou desafiadora/);
  assert.match(pt[1].content, /tom: neutra/);
  assert.doesNotMatch(pt[0].content + pt[1].content, /amb[ií]guo|ambiguous|tom: neutro/);
  const en = W.buildMessages(W.validatePayload({
    tipo: 'uma', idioma: 'en', pergunta: 'Tone of the day?', cartas: [{ id: 'denaro' }]
  }));
  assert.match(en[0].content, /favourable, neutral or challenging/);
  assert.match(en[1].content, /tone: neutral/);
  assert.equal(W.tomLabel('neutro', 'pt'), 'neutra');
  assert.equal(W.tomLabel('neutro', 'pt', { carta: false }), 'neutro');
  assert.equal(W.tomLabel('desafiador', 'pt'), 'desafiadora');
  assert.equal(W.tomLabel('neutro', 'en'), 'neutral');
});
