/* Python Akademi — Service Worker
   Uygulama kabuğunu önbelleğe alır; Pyodide CDN dosyalarını çalışma zamanında saklar. */

const VERSION = '1.0.2';
const CACHE = `pyakademi-static-v${VERSION}`;
const RUNTIME = `pyakademi-runtime-v${VERSION}`;
const PYODIDE_HOST = 'cdn.jsdelivr.net';

const PRECACHE = [
  './',
  './index.html',
  './ders.html',
  './playground.html',
  './sinav.html',
  './sertifika.html',
  './offline.html',
  './404.html',
  './manifest.webmanifest',
  './css/styles.css',
  './vendor/codejar.js',
  './vendor/prism.js',
  './vendor/prism-python.js',
  './js/utils.js',
  './js/progress.js',
  './js/app.js',
  './js/editor.js',
  './js/runner.js',
  './js/pyodide-worker.js?v=1.0.2',
  './js/home.js',
  './js/lesson.js',
  './js/playground.js',
  './js/exam.js',
  './js/certificate.js',
  './js/data/helpers.js',
  './js/data/index.js',
  './js/data/m01.js',
  './js/data/m02.js',
  './js/data/m03.js',
  './js/data/m04.js',
  './js/data/m05.js',
  './js/data/m06.js',
  './js/data/m07.js',
  './js/data/m08.js',
  './js/data/m09.js',
  './js/data/m10.js',
  './js/data/m11.js',
  './js/data/m12.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => key !== CACHE && key !== RUNTIME).map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

function isCacheable(response) {
  return Boolean(response) && (response.ok || response.type === 'opaque');
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (isCacheable(response)) cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE);
  const isNavigate = request.mode === 'navigate';
  const cached = await cache.match(request, isNavigate ? { ignoreSearch: true } : undefined);

  const network = fetch(request)
    .then((response) => {
      if (isCacheable(response)) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);

  if (cached) return cached;

  const response = await network;
  if (response) return response;

  if (isNavigate) {
    const offline = await cache.match('./offline.html');
    if (offline) return offline;
  }

  return new Response('Çevrimdışısın ve bu içerik önbellekte yok.', {
    status: 503,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    if (url.hostname === PYODIDE_HOST && url.pathname.includes('/pyodide/')) {
      event.respondWith(cacheFirst(request, RUNTIME));
    }
    return;
  }

  event.respondWith(staleWhileRevalidate(request));
});
