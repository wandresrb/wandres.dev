// Politica de expulsion por numero de entradas, para dentro del service worker
async function limitarCache(nombre, maximo) {
  const cache = await caches.open(nombre);
  const claves = await cache.keys();
  if (claves.length <= maximo) return 0;
  // Las claves vienen en orden de insercion: las primeras son las mas antiguas
  const sobrantes = claves.slice(0, claves.length - maximo);
  await Promise.all(sobrantes.map(k => cache.delete(k)));
  return sobrantes.length;
}

// Uso tras cada escritura:
// await cache.put(peticion, respuesta);
// await limitarCache('imagenes-v1', 60);
