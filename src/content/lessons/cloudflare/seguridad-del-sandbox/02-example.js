export default {
  async fetch(request, env, ctx) {
    // El Worker solo alcanza lo que env le concede explicitamente.
    // No hay forma de tocar la base de datos de otro inquilino:
    // ese binding sencillamente no existe en este env.
    const valor = await env.MI_KV.get("clave");
    return new Response(valor ?? "sin datos");
  },
};
