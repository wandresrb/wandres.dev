// sw.js
const VERSION = 'v14';

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(VERSION).then((c) => c.addAll(['/', '/app.css', '/app.js']))
  );
  // Nada de skipWaiting aqui. Se espera al mensaje.
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    (async () => {
      const nombres = await caches.keys();
      await Promise.all(
        nombres.filter((n) => n !== VERSION).map((n) => caches.delete(n))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (evento) => {
  if (evento.data?.tipo === 'ACTIVAR_YA') self.skipWaiting();
});
