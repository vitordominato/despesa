// Service Worker - Orçamento da Família
// Cache app shell e bibliotecas externas para uso offline.

const CACHE = 'orcamento-familia-v4';
const SHELL = [
  './',
  './index.html',
  './app.js',
  './manifest.webmanifest',
  './apple-touch-icon.png'
];
const CDN_ALLOW = [
  'https://unpkg.com/react@',
  'https://unpkg.com/react-dom@',
  'https://unpkg.com/prop-types@',
  'https://unpkg.com/recharts@'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  const isShell = url.origin === self.location.origin;
  const isCdn = CDN_ALLOW.some((p) => event.request.url.startsWith(p));
  if (!isShell && !isCdn) return;

  // stale-while-revalidate
  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(event.request).then((cached) => {
        const fetched = fetch(event.request)
          .then((res) => {
            if (res && res.status === 200 && res.type !== 'opaque') {
              cache.put(event.request, res.clone()).catch(() => {});
            }
            return res;
          })
          .catch(() => cached);
        return cached || fetched;
      })
    )
  );
});
