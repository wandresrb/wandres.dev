async scheduled(controller, env, ctx) {
  const corte = Date.now() - 30 * 24 * 60 * 60 * 1000; // 30 dias
  await env.DB.prepare(
    "DELETE FROM sesiones WHERE ultima_actividad < ?",
  ).bind(corte).run();
}
