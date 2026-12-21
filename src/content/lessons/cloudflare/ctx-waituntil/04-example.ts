export default {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(registrarMetrica(env, "cron-ok"));
  },
};
