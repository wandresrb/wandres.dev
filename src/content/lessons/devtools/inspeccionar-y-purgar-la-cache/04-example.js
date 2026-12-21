// Dentro del service worker: estrategia instrumentada y legible en la consola
const REGISTRO = true;
const registrar = (...a) => { if (REGISTRO) console.log('[sw]', ...a); };

self.addEventListener('fetch', (evento) => {
  const url = new URL(evento.request.url);

  // Solo intervenimos en lo nuestro: todo lo demas pasa de largo
  if (url.origin !== self.location.origin) return;
  if (evento.request.method !== 'GET') return;

  // Documentos: red primero con respaldo de cache. Evita servir HTML viejo.
  if (evento.request.mode === 'navigate') {
    evento.respondWith((async () => {
      try {
        const red = await fetch(evento.request);
        const cache = await caches.open('documentos-v1');
        cache.put(evento.request, red.clone());
        registrar('documento desde RED', url.pathname);
        return red;
      } catch {
        const guardado = await caches.match(evento.request);
        registrar('documento desde CACHE (sin red)', url.pathname);
        return guardado || caches.match('/sin-conexion.html');
      }
    })());
    return;
  }

  // Estaticos versionados: cache primero. Su URL cambia si cambia el contenido.
  if (/\.[0-9a-f]{8}\.(js|css|woff2)$/.test(url.pathname)) {
    evento.respondWith((async () => {
      const guardado = await caches.match(evento.request);
      if (guardado) { registrar('estatico desde CACHE', url.pathname); return guardado; }
      const red = await fetch(evento.request);
      const cache = await caches.open('estaticos-v1');
      cache.put(evento.request, red.clone());
      registrar('estatico desde RED y guardado', url.pathname);
      return red;
    })());
    return;
  }

  registrar('sin estrategia, pasa a la red', url.pathname);
});
