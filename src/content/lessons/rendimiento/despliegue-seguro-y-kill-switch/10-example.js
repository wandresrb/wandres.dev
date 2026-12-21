self.addEventListener('install', (evento) => {
  evento.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION);
      // Imprescindibles: si fallan, mejor no instalar.
      await cache.addAll(['/sin-conexion.html']);
      // El resto, uno a uno y sin romper la instalacion.
      await Promise.allSettled(OPCIONALES.map((u) => cache.add(u)));
    })()
  );
});
