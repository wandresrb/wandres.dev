export default {
  async fetch(request, env, ctx) {
    const respuesta = Response.json({ ok: true });
    // El trabajo secundario corre tras responder, sin retrasar al usuario:
    ctx.waitUntil(registrarMetrica(env, request));
    return respuesta;
  },
};
