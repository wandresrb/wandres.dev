// sw.js
const CACHE = 'app-v7';
const CRITICOS = ['/assets/app.js', '/assets/vendor.js', '/assets/rutas.js'];

self.addEventListener('install', (e) => {
e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CRITICOS)));
});

self.addEventListener('fetch', (e) => {
if (e.request.destination !== 'script') return;
e.respondWith(
    caches.match(e.request).then((r) => r ?? fetch(e.request))
);
});
