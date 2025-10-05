const CACHE_NAME = 'pangui-proto-v1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  // remote pangui would be cached when first requested
  // add any local fallback: './assets/fallback-pangui.png'
];

self.addEventListener('install', (evt) => {
  evt.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (evt) => {
  evt.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (evt) => {
  const req = evt.request;
  // Strategy: try cache, then network, and if remote image fails, respond from cache
  evt.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;
      return fetch(req).then(networkRes => {
        // cache the response clone for offline use (but avoid caching streams like camera)
        if (req.method === 'GET' && req.url.startsWith(self.location.origin)) {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
        }
        return networkRes;
      }).catch(() => {
        // fallback for images
        if (req.destination === 'image') {
          return caches.match('./assets/fallback-pangui.png');
        }
      });
    })
  );
});
