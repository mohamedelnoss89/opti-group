// Service Worker - إدارة وتوجيه المحل
// ملاحظة: أي تعديل على ملفات التطبيق يتطلب رفع رقم النسخة ده (v2 → v3 ...)
// حتى تُمسح النسخة القديمة من كاش الأجهزة وتوصّل التحديثات
const CACHE_NAME = 'store-mgmt-v4';
const ASSETS = [
  './',
  './index.html',
  './app.html',
  './styles.css',
  './landing.css',
  './app.js',
  './manifest.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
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
  // ملفات التطبيق الأساسية: الشبكة أولاً ثم الكاش
  // (عشان أي تحديث جديد يوصل فوراً وعند غياب النت يشتغل من الكاش)
  const url = event.request.url;
  const isCore = event.request.mode === 'navigate' ||
    url.includes('app.html') || url.includes('app.js') ||
    url.includes('styles.css') || url.includes('landing.css') ||
    url.includes('manifest.json') || url.endsWith('/');
  if (isCore) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }
  // باقي الملفات (خطوط، صور...): الكاش أولاً
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached);
    })
  );
});
