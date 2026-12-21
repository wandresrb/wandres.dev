async scheduled(controller, env, ctx) {
  const resumen = await procesarLote(env);       // esencial: se espera
  ctx.waitUntil(publicarMetricas(env, resumen)); // accesorio: en paralelo
}
