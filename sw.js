/* RheumHub Service Worker — Subpath-safe PWA (GitHub Pages & localhost) */
const CACHE_NAME = 'rheumhub-shell-v1';

const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/icon.svg',
  './js/app.js',
  './js/utils.js',
  './js/data/criteria.js',
  './js/data/criteriaStore.js',
  './js/data/calculators.js',
  './js/data/updates.js',
  './js/views/criteriaView.js',
  './js/views/criteriaBuilderView.js',
  './js/views/calculatorView.js',
  './js/views/updatesView.js',
  './data/custom_criteria.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      // Use individual puts so one missing optional file never breaks installation
      Promise.allSettled(
        APP_SHELL.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('rheumhub-') && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept cross-origin APIs (PubMed, Europe PMC, Google Fonts dynamic) or local /api/* endpoints
  if (url.origin !== self.location.origin) {
    return;
  }
  if (url.pathname.includes('/api/')) {
    return;
  }

  // Network-first with cache fallback so updates arrive promptly AND app works offline
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => null);
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (req.mode === 'navigate') {
          return (await caches.match('./index.html')) || (await caches.match('./'));
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      })
  );
});
