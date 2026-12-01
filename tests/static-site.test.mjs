import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { read, exists, root } from './helpers.mjs';
import { browserBundle, workerBundle } from '../scripts/build-data.mjs';

test('arquivos gerados estão em dia com data/*.json', () => {
  assert.equal(read('js/cards.js'), browserBundle(), 'rode npm run build:data');
  assert.equal(read('worker/cards-data.js'), workerBundle(), 'rode npm run build:data');
});

test('caminhos relativos: funciona em qualquer subpasta (ex.: /la-vera-sibilla-italiana/)', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /(src|href)="\/(?!\/)/);
  assert.doesNotMatch(read('manifest.json'), /"\/(?!\/)/);
  assert.doesNotMatch(read('css/styles.css'), /url\('\//);
});

test('pré-cache do service worker e ícones do manifest existem', () => {
  const sw = read('sw.js');
  const list = JSON.parse(sw.match(/const CORE = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"'));
  for (const path of list.filter(item => item !== './')) assert.ok(exists(path), path);
  for (const icon of JSON.parse(read('manifest.json')).icons) assert.ok(exists(icon.src), icon.src);
  assert.match(sw, /url\.origin !== self\.location\.origin/);
});

test('chaves de i18n PT e EN são as mesmas e cobrem o HTML', async () => {
  const src = read('js/i18n.js');
  const sandbox = { localStorage: { getItem: () => null, setItem() {} }, document: { querySelectorAll: () => [], documentElement: {}, dispatchEvent() {} }, CustomEvent: class {} };
  sandbox.window = sandbox;
  new Function('window', 'localStorage', 'document', 'CustomEvent', src)(sandbox, sandbox.localStorage, sandbox.document, sandbox.CustomEvent);
  const { pt, en } = sandbox.I18N.STRINGS;
  assert.deepEqual(Object.keys(pt).sort(), Object.keys(en).sort());
  for (const [, key] of read('index.html').matchAll(/data-i18n(?:-ph)?="([^"]+)"/g)) assert.ok(pt[key], key);
});

test('texto vindo da IA nunca entra por innerHTML', () => {
  const app = read('js/app.js');
  const uses = [...app.matchAll(/innerHTML\s*=\s*([^;]+);/g)].map(m => m[1].trim());
  assert.deepEqual(uses, ["tradicao ? LACRE : ROSETA"]);
});

function walk(dir, out = []) {
  for (const name of readdirSync(new URL(dir, root))) {
    if (['node_modules', '.git', 'images', 'fonts', 'icons', 'dist'].includes(name)) continue;
    const rel = dir + name;
    if (statSync(new URL(rel, root)).isDirectory()) walk(rel + '/', out); else out.push(rel);
  }
  return out;
}

test('nenhuma chave de API ou segredo no repositório', () => {
  const patterns = [/sk_[A-Za-z0-9]{20,}/, /xi-api-key['"]?\s*:\s*['"][A-Za-z0-9]{16,}/, /NARRATION_SIGNING_KEY\s*=\s*["'][^"']+["']/, /ELEVENLABS_API_KEY\s*=\s*["'][^"']+["']/, /AKIA[0-9A-Z]{16}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/];
  for (const file of walk('')) {
    if (file.startsWith('tests/')) continue;
    const text = read(file);
    for (const pattern of patterns) assert.doesNotMatch(text, pattern, `${file} ${pattern}`);
  }
  assert.doesNotMatch(read('wrangler.toml'), /^\s*ELEVENLABS_API_KEY|^\s*NARRATION_SIGNING_KEY/m);
});

test('licenças: MIT no código, arte com direitos próprios, OFL das fontes', () => {
  assert.match(read('LICENSE'), /MIT License/);
  assert.match(read('LICENSE'), /NOT licensed under MIT/);
  assert.match(read('NOTICE'), /Modiano/);
  for (const font of ['Cinzel', 'Cormorant-Garamond', 'Pinyon-Script', 'Lora']) assert.ok(exists(`fonts/OFL-${font}.txt`), font);
  const readme = read('README.md');
  assert.match(readme, /direitos próprios/);
  assert.match(readme, /MIT/);
});

test('Worker: nome sibilla-ai, binding AI e nenhum deploy automático', () => {
  const toml = read('wrangler.toml');
  assert.match(toml, /^name = "sibilla-ai"/m);
  assert.match(toml, /binding = "AI"/);
  assert.match(toml, /workers_dev = true/);
  const ci = read('.github/workflows/tests.yml');
  assert.doesNotMatch(ci, /wrangler|deploy/i);
});


test('fichas sem seção astrológica e imagens sem margem branca externa', () => {
  const app = read('js/app.js');
  const css = read('css/styles.css');
  assert.doesNotMatch(app, /class: 'moderna'|t\('moderna(?:_aviso)?'\)/);
  assert.match(css, /\.ficha-arte img, \.miniatura img, \.virar \.face\s*\{[^}]*clip-path: inset\(/);
  assert.doesNotMatch(css, /\.ficha-arte img\s*\{[^}]*border:\s*[1-9]/);
});


test('Codice Fiorentino: medalhões, seleção nativa e métodos de orientação', () => {
  const app = read('js/app.js'), html = read('index.html'), css = read('css/styles.css');
  assert.match(app, /spread\.nome\.pt\.split\(' — '\)\[0\]/);
  assert.match(app, /class: 'medalhao'/);
  assert.match(html, /name="orientacao" id="classico" value="both" checked/);
  assert.match(html, /name="orientacao" value="upright"/);
  assert.match(app, /const classic = \$\('#classico'\)\.checked/);
  assert.match(css, /\.opcao:has\(input:focus-visible\)/);
  assert.match(css, /\.metodo-opcao:has\(input:checked\)/);
  assert.match(css, /--divisoria-svg:/);
});


test('Pergamena: textura local, marca acessível e título caligráfico vivo', () => {
  const html=read('index.html'), css=read('css/styles.css');
  assert.match(html, /class="marca-letreiro"/);
  assert.match(html, /<h2 class="form-titulo" lang="it">La consultazione<\/h2>/);
  assert.match(css, /--textura-papel: url\("data:image\/svg\+xml,/);
  assert.match(css, /\.form-titulo::first-letter[^}]*Pinyon Script/);
  assert.match(css, /\.marca-nome[^}]*-webkit-text-stroke/);
  assert.match(css, /\.marca-medalhao[^}]*width:/);
});


test('ficha modal: cartas são botões, não links de catálogo, e as fichas compartilham conteúdo', () => {
  const app = read('js/app.js'), html = read('index.html'), css = read('css/styles.css');
  assert.match(html, /<dialog id="ficha-modal"[^>]*aria-labelledby="ficha-modal-titulo"/);
  assert.match(app, /h\('button', \{ type: 'button', class: 'virar carta-detalhes'/);
  assert.match(app, /onclick: event => openCardModal\(item, event.currentTarget\)/);
  assert.match(app, /cardContent\(item.card, item\)/);
  assert.match(app, /cardContent\(card\)\);/);
  assert.doesNotMatch(app, /href: '#\/carta\/' \+ item.card.id, text: t\('ficha'\)/);
  assert.match(css, /\.ficha-modal::backdrop/);
  assert.match(css, /\.ficha-invertida img \{ transform: rotate\(180deg\)/);
});

test('ficha modal não recria resultado nem aciona sorteio: preserva estado, posição e foco', () => {
  const app = read('js/app.js');
  const modal = app.slice(app.indexOf('  let modalTrigger'), app.indexOf('  // ---------- sorteio'));
  assert.doesNotMatch(modal, /renderDraw\(|doDraw\(|lastDraw\s*=|location.hash\s*=/);
  const calls = [], trigger = { focus: opts => calls.push(['focus', opts]) };
  const card = { nome: 'Nemico' }, item = { card, invertida: true, posicao: 'O tom do dia' };
  const dialog = { open: false, addEventListener: (name, fn) => { dialog['on'+name] = fn; }, showModal() { this.open=true; calls.push('show'); }, close() { this.open=false; this.onclose(); } };
  const body = { replaceChildren: content => calls.push(content), scrollTop: 99 };
  const close = { addEventListener: () => {}, focus: () => calls.push('close focus') };
  const title = {};
  const elements = { '#ficha-modal':dialog, '#ficha-modal-corpo':body, '#ficha-modal-fechar':close, '#ficha-modal-titulo':title };
  const win = { scrollY: 480, scrollTo:(x,y)=>calls.push(['scroll',x,y]) };
  const open = new Function('$','t','cardContent','window','currentView','BY_ID',modal+'return openCardModal;')(sel=>elements[sel], k=>k, (c,it)=>({c,it}),win,'tiragem',new Map());
  open(item,trigger);
  assert.equal(dialog.open,true);
  assert.deepEqual(calls[0],{c:card,it:item});
  assert.equal(body.scrollTop,0);
  dialog.close();
  assert.deepEqual(calls.slice(-2),[['scroll',0,480],['focus',{preventScroll:true}]]);
});

 test('consulta sem pergunta não cria interface de IA nem chama fetch', async () => {
  const app = read('js/app.js');
  assert.match(app, /const aiBox = pergunta\.trim\(\) \? h\(/);
  assert.match(app, /if \(aiBox\)/);
  const src = app.slice(app.indexOf('  async function askAI('), app.indexOf('  async function narrate('));
  const askAI = new Function('fetch', src+'return askAI;')(() => { throw new Error('unexpected fetch'); });
  for (const pergunta of ['', '  ', undefined, null]) await askAI({pergunta}, null, null);
 });

 test('deploy preserva a voz ElevenLabs configurada no dashboard', () => {
  const toml = read('wrangler.toml');
  assert.match(toml, /^keep_vars = true$/m);
  assert.doesNotMatch(toml, /^\s*ELEVENLABS_VOICE_ID\s*=/m);
 });


test('narração: uma requisição mesmo com cliques concorrentes, download e reprodução usam o mesmo Blob URL', async () => {
  const app = read('js/app.js');
  const source = app.slice(app.indexOf('  function readingState('), app.indexOf('  // ---------- sobre ----------'));
  const state = {}, other = {};
  let calls=0, urls=0, played=0, revoked=0, paused=0, resolveFetch;
  const player={play:async()=>{played++;},pause:()=>{paused++;}};
  const URL={createObjectURL:()=>{urls++;return 'blob:audio';},revokeObjectURL:()=>{revoked++;}};
  const fetch=()=>{calls++;return new Promise(resolve=>{resolveFetch=resolve;});};
  const F=new Function('lastDraw','fetch','URL','h','CONFIG','L','$',source+'return {readingState,narrate,releaseReading};')(state,fetch,URL,()=>player,{workerUrl:'https://example.com'},()=> 'pt',()=>null);
  const ai=F.readingState(state); ai.status='ready';ai.data={narrationToken:'valid'};
  const first=F.narrate(state,{}); await F.narrate(state,{}); await F.narrate(other,{});
  assert.equal(calls,1); assert.equal(ai.audioStatus,'pending');
  resolveFetch({ok:true,blob:async()=>({size:42})}); await first; await F.narrate(state,{});
  assert.equal(calls,1); assert.equal(urls,1); assert.equal(played,1); assert.equal(ai.audioUrl,'blob:audio');assert.equal(ai.player,player);assert.equal(ai.audioStatus,'ready');
  assert.match(source,/href: ai.audioUrl, download: 'sibilla-interpretacao.mp3'/);
  assert.match(source,/src: ai.audioUrl/);
  F.releaseReading(state); assert.equal(revoked,1);assert.equal(paused,1);
});
test('narração: falha não reenvia uma requisição potencialmente faturada', async () => {
  const app=read('js/app.js');const source=app.slice(app.indexOf('  function readingState('),app.indexOf('  // ---------- sobre ----------'));
  const state={};let calls=0;
  const F=new Function('lastDraw','fetch','CONFIG','$',source+'return {readingState,narrate};')(state,async()=>{calls++;throw Error('network');},{workerUrl:'https://example.com'},()=>null);
  const ai=F.readingState(state);ai.status='ready';ai.data={narrationToken:'valid'};
  await F.narrate(state,{});await F.narrate(state,{});
  assert.equal(calls,1);assert.equal(ai.audioStatus,'error');
});
test('interpretação: uma resposta bem-sucedida é reutilizada e cliques concorrentes não repetem inferência', async () => {
  const app=read('js/app.js');const source=app.slice(app.indexOf('  function readingState('),app.indexOf('  // ---------- sobre ----------'));
  const state={pergunta:'Como será a semana?',type:'uma',cards:[{card:{id:'casa'},invertida:false}]};let calls=0,resolveFetch;
  const F=new Function('lastDraw','fetch','CONFIG','L','$',source+'return {readingState,askAI};')(state,()=>{calls++;return new Promise(resolve=>{resolveFetch=resolve;});},{workerUrl:'https://example.com'},()=> 'pt',()=>null);
  const first=F.askAI(state,null,{});await F.askAI(state,null,{});
  assert.equal(calls,1);resolveFetch({ok:true,json:async()=>({ok:true,interpretacao:{titulo:'Teste'}})});await first;await F.askAI(state,null,{});
  assert.equal(calls,1);assert.equal(F.readingState(state).status,'ready');
});

 test('ação inicial da Sibilla centralizada sem alterar botões de áudio', () => {
  const css = read('css/styles.css');
  assert.match(css, /\.ia > button\.botao\s*\{[^}]*display: block;[^}]*margin-inline: auto;/);
 });

 test('emblema oficial responsivo e disponível offline', () => {
  assert.match(read('index.html'), /class="marca-emblema" src="icons\/sibilla-emblema.webp" alt=""/);
  assert.match(read('css/styles.css'), /\.marca-emblema\s*\{[^}]*width: 5\.5rem/);
  assert.ok(exists('icons/sibilla-emblema.webp'));
  assert.match(read('sw.js'), /icons\/sibilla-emblema.webp/);
 });
