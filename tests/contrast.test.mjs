import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from './helpers.mjs';

function luminance(hex) {
  const [r, g, b] = hex.match(/[0-9a-f]{2}/gi).map(x => parseInt(x, 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function ratio(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
const css = read('css/styles.css');
function tokens(selector) {
  const start = css.indexOf(selector + ' {');
  const blockText = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries([...blockText.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map(m => [m[1], m[2]]));
}

test('tema Giorno: textos com contraste AA (≥ 4,5:1) sobre papel e superfície', () => {
  const t = tokens(':root');
  for (const bg of ['papel', 'superficie', 'papel-2']) {
    for (const fg of ['tinta', 'tinta-suave', 'carminio', 'verde', 'azul', 'ouro-texto']) {
      assert.ok(ratio(t[fg], t[bg]) >= 4.5, `${fg} sobre ${bg}: ${ratio(t[fg], t[bg]).toFixed(2)}`);
    }
  }
  // O ouro puro é só decorativo (filetes e selos), nunca texto.
  assert.ok(ratio(t.ouro, t.papel) < 4.5);
  assert.doesNotMatch(css, /[^-]color:\s*var\(--ouro\)\s*;/);
});

test('tema Sera: textos com contraste AA', () => {
  const t = tokens("[data-theme='sera']");
  for (const bg of ['papel', 'superficie', 'papel-2']) {
    for (const fg of ['tinta', 'tinta-suave', 'carminio', 'verde', 'azul', 'ouro-texto']) {
      assert.ok(ratio(t[fg], t[bg]) >= 4.5, `sera ${fg} sobre ${bg}: ${ratio(t[fg], t[bg]).toFixed(2)}`);
    }
  }
});

test('selos de tom, botões e chips: marfim sobre fundo sólido ≥ 4,5:1', () => {
  for (const bg of ['#2F5D46', '#755A14', '#A8321F', '#93291A', '#1F2F4A']) assert.ok(ratio('#FBF4E2', bg) >= 4.5, bg);
  assert.ok(ratio('#4A3608', '#D9B45A') >= 4.5, 'letra da roseta');
});


test('Pergamena: cores dos letreiros em fundo de cabeçalho nos dois temas', () => {
  for (const [fg,bg] of [['#983B26','#FAF3E2'],['#2F5D46','#FAF3E2'],['#F2A18A','#2D2820'],['#8CC5A4','#2D2820']]) assert.ok(ratio(fg,bg)>=4.5, fg);
});
