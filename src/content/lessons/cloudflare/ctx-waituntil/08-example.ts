ctx.waitUntil(
  Promise.all([
    auditar(env, request),
    invalidarCache(env),
    notificar(env),
  ]).catch((e) => console.error("trabajo de fondo fallo", e)),
);
