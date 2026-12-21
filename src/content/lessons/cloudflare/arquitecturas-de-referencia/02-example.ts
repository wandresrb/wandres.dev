// La ruta ideal del arquetipo de contenido: cero viajes cuando acierta.
const cache = caches.default;
const clave = new Request(`${url.origin}${url.pathname}?v=${idioma}-${moneda}`, req);
const cacheada = await cache.match(clave);
if (cacheada) return cacheada;

const respuesta = await construirPagina(env, url);
respuesta.headers.set("cache-control", "public, max-age=60, stale-while-revalidate=600");
ctx.waitUntil(cache.put(clave, respuesta.clone()));
return respuesta;
