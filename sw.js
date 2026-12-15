/* ============================================================
   SOLEIL — Service Worker (PWA)
   Cache inteligente para shell local sem interferir no Firebase
   ============================================================ */

const CACHE_NAME = 'soleil-pwa-v3';
const STATIC_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './firebase-service.js',
  './manifest.webmanifest',
  './images/soleil.png',
  './images/soleil_O_black.png',
  './images/soleil_O_white.png',
  './images/icon-192.png',
  './images/icon-512.png',
  './fonts/SelznickRemixNF.otf',
  './fonts/SelznickRemixNF.ttf'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Nunca intercepta chamadas externas (Firebase Auth, Firestore, Google Fonts)
  if (url.origin !== self.location.origin) {
    return;
  }

  // Network-first para HTML/JS/CSS para sempre pegar a versão mais recente quando online
  if (
    req.destination === 'document' ||
    req.destination === 'script' ||
    req.destination === 'style' ||
    url.pathname.endsWith('.webmanifest')
  ) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Cache-first para imagens e fontes locais
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
