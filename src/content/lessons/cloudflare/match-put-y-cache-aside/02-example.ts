export default {
  async fetch(request, env, ctx): Promise<Response> {
    const cache = caches.default;

    const acierto = await cache.match(request);
    if (acierto) {
      return new Response(acierto.body, acierto);
    }

    const filas = await env.DB.prepare("SELECT * FROM articulos").all();
    const fresca = new Response(JSON.stringify(filas.results), {
      headers: {
        "content-type": "application/json",
        "cache-control": "public, s-maxage=300",
      },
    });

    ctx.waitUntil(cache.put(request, fresca.clone()));
    return fresca;
  },
} satisfies ExportedHandler<Env>;
