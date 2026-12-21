export default {
  async fetch(request, env, ctx) {
    return new Response("via HTTP");
  },
  async scheduled(event, env, ctx) {
    // se ejecuta segun un cron, sin peticion HTTP
  },
};
