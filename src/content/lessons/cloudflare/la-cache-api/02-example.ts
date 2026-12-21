export default {
  async fetch(request, env, ctx): Promise<Response> {
    const cache = caches.default;
    const cacheada = await cache.match(request);
    if (cacheada) return cacheada;

    const respuesta = new Response(JSON.stringify({ hora: Date.now() }), {
      headers: {
        "content-type": "application/json",
        "cache-control": "public, s-maxage=60",
      },
    });

    ctx.waitUntil(cache.put(request, respuesta.clone()));
    return respuesta;
  },
} satisfies ExportedHandler<Env>;
