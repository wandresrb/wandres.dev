async function cacheFirst(peticion, nombreCache) {
  const cache = await caches.open(nombreCache);
  const enCache = await cache.match(peticion);
  if (enCache) return enCache;

  const respuesta = await fetch(peticion);
  // Solo se guardan respuestas correctas y del propio origen.
  if (respuesta.ok && respuesta.type === 'basic') {
    cache.put(peticion, respuesta.clone());
  }
  return respuesta;
}
