self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    (async () => {
      if (self.registration.navigationPreload) {
        await self.registration.navigationPreload.enable();
      }
      const nombres = await caches.keys();
      await Promise.all(
        nombres.filter((n) => n !== CAPARAZON).map((n) => caches.delete(n))
      );
      await self.clients.claim();
    })()
  );
});
