async scheduled(controller, env, ctx) {
  try {
    await tareaPrincipal(env);
    ctx.waitUntil(
      env.KV.put("cron:ultimo-ok", String(controller.scheduledTime)),
    );
  } catch (e) {
    console.error("cron fallo", e);
    throw e; // que el desenlace en Cron Events sea un error visible
  }
}
