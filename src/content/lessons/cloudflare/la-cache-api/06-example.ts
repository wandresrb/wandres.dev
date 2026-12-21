const fragmentos = await caches.open("fragmentos:v3");
await fragmentos.put(clave, respuesta.clone());
