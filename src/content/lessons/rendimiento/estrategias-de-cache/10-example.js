const CACHES = {
  estaticos: 'estaticos-v14',
  documentos: 'documentos-v14',
  datos: 'datos-v14',
  imagenes: 'imagenes-v14',
};

async function enrutar(peticion, url) {
  if (peticion.mode === 'navigate') {
    try {
      return await networkFirst(peticion, CACHES.documentos, 3000);
    } catch {
      return (await caches.match('/sin-conexion.html')) || Response.error();
    }
  }
  if (/\.[0-9a-f]{8,}\.(js|css|woff2)$/.test(url.pathname)) {
    return cacheFirst(peticion, CACHES.estaticos);
  }
  if (url.pathname.startsWith('/api/referencia/')) {
    return staleWhileRevalidate(peticion, CACHES.datos);
  }
  if (url.pathname.startsWith('/api/')) {
    return networkFirst(peticion, CACHES.datos, 5000);
  }
  if (peticion.destination === 'image') {
    return cacheFirst(peticion, CACHES.imagenes).then(limitar(CACHES.imagenes, 60));
  }
  return fetch(peticion);
}

// Recorta la cache al numero de entradas indicado, las mas antiguas primero.
function limitar(nombre, maximo) {
  return async (respuesta) => {
    const cache = await caches.open(nombre);
    const claves = await cache.keys();
    for (let i = 0; i < claves.length - maximo; i++) {
      await cache.delete(claves[i]);
    }
    return respuesta;
  };
}
