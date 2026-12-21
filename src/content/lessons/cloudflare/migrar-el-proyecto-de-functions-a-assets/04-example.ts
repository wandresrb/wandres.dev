export default {
  async fetch(request, env, ctx) {
    const inicio = Date.now();
    const respuesta = await enrutar(request, env);
    ctx.waitUntil(registrar(env, request, Date.now() - inicio));
    return respuesta;
  },
};
