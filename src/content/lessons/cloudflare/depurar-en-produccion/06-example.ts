export default {
  async fetch(request, env, ctx) {
    const inicio = Date.now();
    const respuesta = await manejar(request, env);

    // 1. La telemetria pesada va a Analytics Engine (no bloqueante, casi gratis)
    env.AE.writeDataPoint({
      indexes: [new URL(request.url).pathname],
      doubles: [Date.now() - inicio],
    });

    // 2. El trabajo diferido se hace con waitUntil: DESPUES de responder
    ctx.waitUntil(registrarAuditoria(request, respuesta));

    // 3. Devuelve ya; el usuario no espera a la instrumentacion
    return respuesta;
  },
};
