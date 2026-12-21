async function networkFirst(peticion, nombreCache, limiteMs = 3000) {
  const cache = await caches.open(nombreCache);

  try {
    const controlador = new AbortController();
    const reloj = setTimeout(() => controlador.abort(), limiteMs);
    const respuesta = await fetch(peticion, { signal: controlador.signal });
    clearTimeout(reloj);

    if (respuesta.ok) cache.put(peticion, respuesta.clone());
    return respuesta;
  } catch {
    const enCache = await cache.match(peticion);
    if (enCache) return enCache;
    throw new Error('Sin red y sin copia en cache');
  }
}
