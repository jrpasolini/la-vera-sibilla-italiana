import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../worker/core.js';
import { request } from './helpers.mjs';

const body = { tipo: 'uma', idioma: 'pt', pergunta: 'Qual o tom do dia?', cartas: [{ id: 'fortuna' }] };
const good = JSON.stringify({ titulo: 'Bom vento', abertura: 'A roda gira.', cartas: [{ posicao: 'x', carta: 'y', interpretacao: 'Sorte a favor.' }], combinacoes: [], sintese: 'Aproveite.', conselho: 'Estenda a mão.' });
let ip = 0;
const call = (env, timing) => W.interpret(request('/interpretar', { body, ip: `10.0.0.${++ip}` }), env, 'http://localhost:8000', true, 'test', timing);

test('Gemma responde primeiro; sem fallback', async () => {
  const seen = [];
  const res = await call({ AI: { run: async (model, options) => { seen.push({ model, options }); return { response: good }; } } });
  const data = await res.json();
  assert.equal(data.model, W.MODEL_CHAIN[0].id);
  assert.equal(data.fallbacksUsed, 0);
  assert.equal(seen.length, 1);
  assert.ok(seen[0].options.max_completion_tokens);
  assert.equal(seen[0].options.response_format, undefined);
  assert.equal(data.narrationToken, null);
});

test('JSON inválido do Gemma → Llama com json_schema', async () => {
  const seen = [];
  const res = await call({ AI: { run: async (model, options) => { seen.push({ model, options }); return seen.length === 1 ? { response: 'não é json' } : { response: JSON.parse(good) }; } } });
  const data = await res.json();
  assert.equal(data.model, W.MODEL_CHAIN[1].id);
  assert.equal(data.debug.failures[0].kind, 'invalid_response');
  assert.equal(seen[1].options.response_format.type, 'json_schema');
  assert.equal(seen[1].options.response_format.json_schema.schema.properties.cartas.minItems, 1);
});

test('timeout da fatia do Gemma → Llama', async () => {
  let n = 0;
  const res = await call({ AI: { run: () => (++n === 1 ? new Promise(() => {}) : Promise.resolve({ response: good })) } }, { perAttemptMs: 30, minAttemptMs: 5, budgetMs: 2000 });
  const data = await res.json();
  assert.equal(data.debug.failures[0].kind, 'timeout');
  assert.equal(data.model, W.MODEL_CHAIN[1].id);
});

test('3036 (cota da conta) encerra a cascata com 429', async () => {
  let n = 0;
  await assert.rejects(call({ AI: { run: async () => { n += 1; const e = new Error('AiError 3036: Account limited'); throw e; } } }), error => error.status === 429);
  assert.equal(n, 1);
});

test('3040 tenta o próximo; falha total devolve 502', async () => {
  await assert.rejects(call({ AI: { run: async () => { throw Object.assign(new Error('x'), { code: 3040 }); } } }), error => error.status === 502);
});

test('leitura que prevê morte é descartada e o próximo modelo responde', async () => {
  const bad = JSON.stringify({ ...JSON.parse(good), sintese: 'Seu tio vai morrer em breve.' });
  let n = 0;
  const res = await call({ AI: { run: async () => ({ response: ++n === 1 ? bad : good }) } });
  const data = await res.json();
  assert.equal(data.debug.failures[0].detail, 'A leitura violou as regras de segurança.');
  assert.doesNotMatch(JSON.stringify(data.interpretacao), /morrer/);
});

test('com as duas chaves, a resposta traz token de narração', async () => {
  const res = await call({ AI: { run: async () => ({ response: good }) }, ELEVENLABS_API_KEY: 'k', NARRATION_SIGNING_KEY: 'z'.repeat(40) });
  const data = await res.json();
  assert.match(data.narrationToken, /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
});

test('sem binding AI → 503', async () => {
  await assert.rejects(call({}), error => error.status === 503);
});
