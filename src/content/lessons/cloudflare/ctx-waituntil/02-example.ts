export default {
  async scheduled(controller, env, ctx) {
    // MAL: promesa suelta, nadie la espera
    registrarMetrica(env, "cron-ok"); // devuelve una Promise ignorada
  },
};
