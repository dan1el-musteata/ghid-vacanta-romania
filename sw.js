/* ==========================================================================
   Service Worker — Network-First cu Fallback Offline (Ghid Bucovina PWA)
   Când ai internet: ia mereu versiunea nouă imediat (fără conflicte CSS/JS).
   Când ești offline: servește instant fișierele din cache.
   ========================================================================== */

const CACHE_NAME = 'bucovina-guide-v5-1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './css/styles.css?v=5.1',
  './js/icons.js?v=5.1',
  './js/data.js?v=5.1',
  './js/app.js?v=5.1',
  './manifest.webmanifest?v=5.0',
  './icons/icon.svg',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
          return null;
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first: actualizări instant online, fallback garantat din cache offline
  event.respondWith(
    fetch(event.request).then(function (networkResponse) {
      if (networkResponse && networkResponse.status === 200) {
        const copy = networkResponse.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, copy);
        });
      }
      return networkResponse;
    }).catch(function () {
      return caches.match(event.request).then(function (cached) {
        return cached || caches.match('./index.html');
      });
    })
  );
});
