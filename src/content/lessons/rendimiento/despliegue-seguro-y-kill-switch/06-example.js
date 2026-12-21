// sw-lapida.js -> se despliega tal cual como /sw.js en una emergencia.
// No tiene manejador de fetch: todas las peticiones van a la red.

self.addEventListener('install', () => {
  // Nada que instalar. Adelanta la activacion.
  self.skipWaiting();
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    (async () => {
      // 1. Borrar todas las cachES de este origen.
      const nombres = await caches.keys();
      await Promise.all(nombres.map((n) => caches.delete(n)));

      // 2. Darse de baja. A partir de aqui no controla nada nuevo.
      await self.registration.unregister();

      // 3. Recargar las ventanas abiertas para que dejen de estar
      //    controladas por este worker.
      const ventanas = await self.clients.matchAll({ type: 'window' });
      for (const ventana of ventanas) {
        ventana.navigate(ventana.url).catch(() => {});
      }
    })()
  );
});
