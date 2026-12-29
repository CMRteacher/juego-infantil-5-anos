// ============================================================================
// SERVICE WORKER PWA — Infantil 5 Años: Exploradores del Cielo
// Precaché completo del App Shell + Iconos PNG + Caché inteligente offline
// para fotos reales de aves y fuentes tipográficas (iPad, iPhone, Android)
// ============================================================================

const APP_CACHE = 'infantil5-app-v9';
const MEDIA_CACHE = 'infantil5-media-v1';

const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './audio.js',
  './canvas-art.js',
  './games-arcade.js',
  './evaluation.js',
  './manifest.json',
  './icon.svg',
  './icon-152.png',
  './icon-167.png',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(APP_CACHE)
      .then(cache => cache.addAll(APP_SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  const keep = new Set([APP_CACHE, MEDIA_CACHE]);
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => !keep.has(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // 1. Page navigations: Network-First with instant offline fallback to index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(APP_CACHE).then(c => c.put('./index.html', clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // 2. Same-origin MP3/M4A audio: Cache-First in MEDIA_CACHE (saves bandwidth & works offline once played)
  if (url.origin === self.location.origin && (url.pathname.endsWith('.mp3') || url.pathname.endsWith('.m4a'))) {
    event.respondWith(
      caches.match(req).then(cached => {
        if (cached) return cached;
        return fetch(req).then(res => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(MEDIA_CACHE).then(c => c.put(req, clone)).catch(() => {});
          }
          return res;
        }).catch(() => new Response('', { status: 504 }));
      })
    );
    return;
  }

  // 3. Same-origin app shell & icons: Stale-While-Revalidate (instant startup + silent update)
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then(cached => {
        const netPromise = fetch(req).then(res => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(APP_CACHE).then(c => c.put(req, clone)).catch(() => {});
          }
          return res;
        }).catch(() => cached);
        return cached || netPromise;
      })
    );
    return;
  }

  // 3. External bird photos (Wikimedia/Wikipedia) & Google Fonts: Cache-First offline media cache
  const isMedia = /wikipedia\.org|wikimedia\.org|fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(url.hostname);
  if (isMedia) {
    event.respondWith(
      caches.match(req).then(cached => {
        if (cached) return cached;
        return fetch(req).then(res => {
          if (res && (res.ok || res.type === 'opaque')) {
            const clone = res.clone();
            caches.open(MEDIA_CACHE).then(c => c.put(req, clone)).catch(() => {});
          }
          return res;
        }).catch(() => new Response('', { status: 504 }));
      })
    );
  }
});
