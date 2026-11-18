/**
 * मुट्ठी POLICE — Service Worker (Offline Cache Engine)
 * v11.0.0 — Restored Clean GitHub Dark Primer Aesthetic
 */

const CACHE_NAME = 'mutthi-police-v11.0.0';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './styles.css',
  './bundle.js',
  './intro.png',
  './manifest.json',
  './favicon.png',
  './favicon.ico',
  './icon-192.png',
  './icon-512.png',
];

// Install Event — cache fresh assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Pre-caching Mutthi Police assets v4');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  // Force the new SW to activate immediately (skip waiting)
  self.skipWaiting();
});

// Activate Event — delete ALL old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // Delete every cache that isn't the current one
          if (cacheName !== CACHE_NAME) {
            console.log('[SW] Deleting stale cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      // Take control of all open clients immediately
      return self.clients.claim();
    })
  );
});

// Fetch Event — Network-first for HTML/JS/CSS, cache fallback
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // For navigation requests and core assets: network-first (always fresh)
  if (
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css')
  ) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => {
          // Offline fallback — serve from cache
          return caches.match(event.request).then((cached) => {
            return cached || caches.match('./index.html');
          });
        })
    );
    return;
  }

  // For images/icons: cache-first
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      });
    })
  );
});
