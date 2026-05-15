// Service Worker para o Orçamento da Família
// Mantém o app funcionando offline e salva os assets em cache.

const CACHE_NAME = 'orcamento-familia-v2';
const APP_SHELL = [
  './',
  './index.html',
  './app.compiled.js',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './vendor/tailwind.css',
  './vendor/react.min.js',
  './vendor/react-dom.min.js',
  './vendor/prop-types.min.js',
  './vendor/recharts.min.js'
];

// Instala e pré-carrega o app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(APP_SHELL).catch((err) => {
        console.warn('Falha ao cachear app shell:', err);
      })
    )
  );
  self.skipWaiting();
});

// Limpa caches antigos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// Estratégia: stale-while-revalidate
// Serve do cache rapidamente, atualiza em background.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // Não cachear requisições de extensão ou de outros protocolos
  const url = new URL(event.request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(event.request).then((cached) => {
        const networkFetch = fetch(event.request)
          .then((response) => {
            if (response && response.status === 200 && response.type !== 'opaque') {
              cache.put(event.request, response.clone()).catch(() => {});
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    )
  );
});
