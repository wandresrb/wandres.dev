// Dentro del service worker: actualizacion inmediata. Comodo y peligroso.
self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open('armazon-v4').then(c => c.addAll(['/', '/app.css', '/app.js']))
  );
  self.skipWaiting();          // no esperar a que se cierren los clientes
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil((async () => {
    // Limpiar cachés de versiones anteriores
    const nombres = await caches.keys();
    await Promise.all(nombres
      .filter(n => n.startsWith('armazon-') && n !== 'armazon-v4')
      .map(n => caches.delete(n)));
    await self.clients.claim();   // tomar el control de las pestañas abiertas
  })());
});
