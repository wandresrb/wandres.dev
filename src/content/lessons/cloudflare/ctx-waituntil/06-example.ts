export default {
  async fetch(request, env, ctx): Promise<Response> {
    const res = new Response("ok");
    ctx.waitUntil(auditar(env, request)); // sigue tras responder
    return res; // el cliente recibe la respuesta de inmediato
  },
};
