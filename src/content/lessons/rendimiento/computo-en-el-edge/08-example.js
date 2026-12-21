// En la funcion de borde.
export default {
  async fetch(peticion) {
    const t0 = Date.now();
    const cacheada = await caches.default.match(peticion);
    const tCache = Date.now() - t0;

    const t1 = Date.now();
    const respuesta = cacheada || (await fetch(peticion));
    const tOrigen = Date.now() - t1;

    const salida = new Response(respuesta.body, respuesta);
    salida.headers.set(
      'Server-Timing',
      `cache;dur=${tCache};desc="${cacheada ? 'HIT' : 'MISS'}", ` +
      `origen;dur=${tOrigen}, ` +
      `borde;dur=${Date.now() - t0}`
    );
    // Sin esto, otro origen no puede leer los tiempos.
    salida.headers.set('Timing-Allow-Origin', '*');
    return salida;
  },
};
