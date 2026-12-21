// No hay region ni pool persistente que configurar.
// El Worker recibe sus recursos por 'env', ya conectados y globales.
export default {
  async fetch(request, env) {
    const valor = await env.MI_KV.get("clave");
    return new Response(valor ?? "sin datos");
  },
};
