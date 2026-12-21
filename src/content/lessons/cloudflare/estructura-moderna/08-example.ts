export default {
  async fetch(request, env, ctx) {
    const valor = await env.MI_KV.get("clave");
    return new Response(valor ?? "vacio");
  },
};
