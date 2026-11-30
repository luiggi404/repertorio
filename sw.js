// Cache per far funzionare l'app anche offline
const CACHE = 'repertorio-v6';
const FILES = [
  './', './index.html', './manifest.webmanifest', './icon.png',
  './lib/chess.js', './lib/chessground.min.js', './lib/chessground.base.css', './lib/chessground.cburnett.css', './lib/stockfish/stockfish-19-lite-single.js', './lib/stockfish/stockfish-19-lite-single.wasm',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('repertorio-') && k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

// Rete prima, cache come riserva
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  if (url.pathname.endsWith('/version.json')) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
