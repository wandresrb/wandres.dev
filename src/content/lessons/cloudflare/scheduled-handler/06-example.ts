export default {
  async fetch(request, env, ctx): Promise<Response> {
    return new Response("sirvo HTTP");
  },
  async scheduled(controller, env, ctx): Promise<void> {
    // corro en el horario, sin nadie que pida nada
    await env.KV.put("ultimo-cron", new Date().toISOString());
  },
};
