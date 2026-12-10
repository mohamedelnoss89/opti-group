// Service Worker على root - opti-group
// يستجيب لكل الـ fetches لجعل الموقع PWA كامل قابل للتثبيت
const CACHE_NAME = 'opti-group-v2';

// ملفات التطبيق الأساسية (تُخزّن فوراً عند التثبيت)
const CORE_ASSETS = [
  '/store-app/index.html',
  '/store-app/styles.css',
  '/store-app/app.js',
  '/store-app/service-worker.js',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(CORE_ASSETS).catch(() => {})
    )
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

// الاستجابة لكل fetch events (مهم لـ PWA installability)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  // تجاهل الطلبات الخارجية
  if (url.origin !== self.location.origin) return;

  // لملفات store-app: استراتيجية cache-first
  if (url.pathname.startsWith('/store-app/') ||
      url.pathname === '/manifest.json' ||
      url.pathname.startsWith('/icons/')) {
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
    return;
  }

  // لباقي الصفحات: استراتيجية network-first مع fallback للـ cache
  event.respondWith(
    fetch(event.request).then((response) => {
      // تخزين نسخة في الـ cache
      if (response && response.status === 200 && response.type === 'basic') {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
      }
      return response;
    }).catch(() => {
      // fallback للـ cache
      return caches.match(event.request).then((cached) => cached || Response.error());
    })
  );
});
