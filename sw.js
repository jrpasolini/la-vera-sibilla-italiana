/* Service worker: núcleo em pré-cache, imagens em cache sob demanda. Troque VERSION a cada release. */
const VERSION = 'sibilla-v0.3.6';
const CORE = [
  './', 'index.html', 'manifest.json', 'css/styles.css',
  'js/config.js', 'js/cards.js', 'js/i18n.js', 'js/accessibility.js', 'js/app.js',
  'fonts/cormorant.woff', 'fonts/cormorant-italic.woff', 'fonts/cinzel.woff', 'fonts/pinyon.woff', 'fonts/lora-400.ttf', 'fonts/lora-600.ttf',
  'images/verso.webp', 'images/verso-thumb.webp', 'icons/icon-192.png', 'icons/favicon-64.png', 'icons/sibilla-emblema.webp', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== VERSION).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // Worker de IA e voz nunca passam pelo cache
  if (url.pathname.includes('/images/')) {
    event.respondWith(caches.open(VERSION).then(async cache => {
      const hit = await cache.match(request);
      if (hit) return hit;
      const response = await fetch(request);
      if (response.ok) cache.put(request, response.clone());
      return response;
    }));
    return;
  }
  event.respondWith(fetch(request).then(response => {
    if (response.ok) caches.open(VERSION).then(cache => cache.put(request, response.clone()));
    return response;
  }).catch(() => caches.match(request).then(hit => hit || caches.match('index.html'))));
});
