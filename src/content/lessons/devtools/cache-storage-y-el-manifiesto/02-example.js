// Inventario completo de las caches del origen, con tamaños
(async () => {
  const nombres = await caches.keys();
  if (!nombres.length) return console.log('No hay caches en este origen.');

  const filas = [];
  for (const nombre of nombres) {
    const cache = await caches.open(nombre);
    const peticiones = await cache.keys();
    let bytes = 0;
    for (const req of peticiones) {
      const res = await cache.match(req);
      if (!res) continue;
      const buf = await res.clone().arrayBuffer().catch(() => null);
      bytes += buf ? buf.byteLength : 0;
    }
    filas.push({ cache: nombre, entradas: peticiones.length, kb: Math.round(bytes / 1024) });
  }
  console.table(filas.sort((a, b) => b.kb - a.kb));

  // Detalle de una cache concreta
  window.verCache = async (nombre) => {
    const cache = await caches.open(nombre);
    const peticiones = await cache.keys();
    const detalle = [];
    for (const req of peticiones) {
      const res = await cache.match(req);
      detalle.push({
        url: new URL(req.url).pathname.slice(-52),
        metodo: req.method,
        estado: res?.status,
        tipo: res?.type,
        contentType: res?.headers.get('content-type') || '',
        fecha: res?.headers.get('date') || ''
      });
    }
    console.table(detalle);
    return detalle;
  };

  window.purgarTodo = async () => {
    const n = await caches.keys();
    await Promise.all(n.map(x => caches.delete(x)));
    console.log('Eliminadas', n.length, 'caches. Recarga para comprobar.');
  };

  console.log('Usa verCache(nombre) o purgarTodo()');
})();
