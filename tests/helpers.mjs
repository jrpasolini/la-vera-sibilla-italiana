import { readFileSync, existsSync } from 'node:fs';
export const root = new URL('../', import.meta.url);
export const read = path => readFileSync(new URL(path, root), 'utf8');
export const exists = path => existsSync(new URL(path, root));
export const deck = () => JSON.parse(read('data/cartas.json'));
export const spreads = () => JSON.parse(read('data/tiragens.json'));
export function request(path, { method = 'POST', body, origin = 'http://localhost:8000', ip = '203.0.113.1', contentType = 'application/json' } = {}) {
  const headers = { 'CF-Connecting-IP': ip };
  if (origin) headers.Origin = origin;
  if (contentType) headers['Content-Type'] = contentType;
  return new Request('https://sibilla-ai.example' + path, { method, headers, body: body === undefined ? undefined : (typeof body === 'string' ? body : JSON.stringify(body)) });
}
