const CACHE_NAME = 'melanie-pwa-v1';
const PRECACHE_URLS = [
  './mel.html',
  './estilo.css',
  './manifest.json',
  './icons/icon-192.svg',
  './icons/icon-512.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      // cache a copy for future
      return caches.open(CACHE_NAME).then((cache) => {
        try { cache.put(req, res.clone()); } catch (e) { /* some responses can't be cached */ }
        return res;
      });
    }).catch(()=>{
      // fallback to cached root
      return caches.match('./mel.html');
    }))
  );
});
