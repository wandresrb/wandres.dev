async scheduled(controller, env, ctx) {
  switch (controller.cron) {
    case "*/5 * * * *":
      await sincronizar(env);
      break;
    case "0 0 * * *":
      await limpiezaDiaria(env);
      break;
  }
}
