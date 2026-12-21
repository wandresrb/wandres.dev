self.addEventListener('fetch', (evento) => {
  if (evento.request.mode !== 'navigate') return;

  evento.respondWith(
    (async () => {
      // 1. La respuesta que el navegador ya lanzo mientras arrancabamos.
      const precargada = await evento.preloadResponse;
      if (precargada) {
        const cache = await caches.open('documentos-v14');
        cache.put(evento.request, precargada.clone());
        return precargada;
      }

      // 2. Si no hay precarga, red normal con tiempo limite.
      try {
        return await fetch(evento.request);
      } catch {
        return (
          (await caches.match(evento.request)) ||
          (await caches.match('/sin-conexion.html')) ||
          Response.error()
        );
      }
    })()
  );
});
