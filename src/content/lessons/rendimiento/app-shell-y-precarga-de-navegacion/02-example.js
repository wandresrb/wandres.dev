const CAPARAZON = 'caparazon-v14';
const ARCHIVOS_CAPARAZON = [
  '/caparazon.html',
  '/app.a3f9c1d2.css',
  '/app.7b2e4f80.js',
  '/logo.svg',
  '/sin-conexion.html',
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CAPARAZON).then((c) => c.addAll(ARCHIVOS_CAPARAZON))
  );
});

self.addEventListener('fetch', (evento) => {
  if (evento.request.mode !== 'navigate') return;
  // Toda navegacion recibe el mismo caparazon; el enrutador del cliente
  // decide que pintar dentro.
  evento.respondWith(
    caches.match('/caparazon.html').then((r) => r || fetch(evento.request))
  );
});
