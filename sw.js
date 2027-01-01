/*!
 * sw.js — Insaengspo service worker (offline app shell)
 * Cache-first for the static shell; everything is same-origin and versioned.
 */
const CACHE_NAME = 'insaengspo-shell-v1.7.0';

const SHELL = [
  './',
  './index.html',
  './styles.css',
  './config.js',
  './saju-engine.js',
  './content-i18n.js',
  './compat-engine.js',
  './share-card.js',
  './app.js',
  './manifest.json',
  './fonts/fonts.css',
  './fonts/CormorantGaramond-500.woff2',
  './fonts/CormorantGaramond-600.woff2',
  './fonts/CormorantGaramond-700.woff2',
  './fonts/CormorantGaramond-500i.woff2',
  './fonts/Inter-400.woff2',
  './fonts/Inter-500.woff2',
  './fonts/Inter-600.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  // Custom Saju Art 3-Pack gallery (sample artwork, neutral file names)
  './assets/art/art-editorial-01.webp',
  './assets/art/art-editorial-02.webp',
  './assets/art/art-editorial-03.webp',
  './assets/art/art-mystic-01.webp',
  './assets/art/art-mystic-02.webp',
  './assets/art/art-mystic-03.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never intercept external calls

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => {
        if (req.mode === 'navigate') return caches.match('./index.html');
        throw new Error('offline');
      });
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
