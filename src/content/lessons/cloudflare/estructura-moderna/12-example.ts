export default {
  async fetch(request, env, ctx) {
    const respuesta = new Response("visto");
    ctx.waitUntil(env.LOGS.put(crypto.randomUUID(), request.url));
    return respuesta;
  },
};
