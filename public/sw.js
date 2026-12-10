// Service Worker على root - opti-group
const CACHE_NAME = 'opti-group-v1';
const APP_ASSETS = [
  '/store-app/index.html',
  '/store-app/styles.css',
  '/store-app/app.js',
  '/store-app/service-worker.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS)).catch(() => {})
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
  if (event.request.method !== 'GET') return;
  // تخزين ملفات store-app فقط (التطبيق الفعلي)
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/store-app/')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
          }
          return response;
        }).catch(() => cached);
      })
    );
  }
});
