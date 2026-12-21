// Escritura defensiva con comprobacion previa y recuperacion
async function guardarEnCacheConEspacio(nombreCache, peticion, respuesta, margenMB = 50) {
  const est = await navigator.storage?.estimate?.();
  if (est) {
    const libreMB = (est.quota - est.usage) / 1048576;
    if (libreMB < margenMB) {
      console.warn('Poco espacio:', libreMB.toFixed(1), 'MB. Liberando antes de escribir.');
      await liberarEspacio(nombreCache, 0.3);   // suelta el 30% mas antiguo
    }
  }

  try {
    const cache = await caches.open(nombreCache);
    await cache.put(peticion, respuesta.clone());
    return true;
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      console.warn('Cuota agotada. Liberando y reintentando una vez.');
      await liberarEspacio(nombreCache, 0.5);
      try {
        const cache = await caches.open(nombreCache);
        await cache.put(peticion, respuesta.clone());
        return true;
      } catch {
        console.error('Sigue sin caber. Se continua sin cachear.');
        return false;   // la aplicacion sigue funcionando, solo sin caché
      }
    }
    throw e;
  }
}

async function liberarEspacio(nombreCache, fraccion) {
  const cache = await caches.open(nombreCache);
  const claves = await cache.keys();
  const cuantas = Math.ceil(claves.length * fraccion);
  await Promise.all(claves.slice(0, cuantas).map(k => cache.delete(k)));
  console.log('Eliminadas', cuantas, 'entradas antiguas de', nombreCache);
}
