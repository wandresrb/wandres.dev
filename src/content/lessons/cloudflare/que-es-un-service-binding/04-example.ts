export default {
  async fetch(request, env, ctx): Promise<Response> {
    // env.AUTH es otro Worker, invocado sin URL ni credenciales
    const veredicto = await env.AUTH.fetch(request);
    if (veredicto.status !== 200) {
      return new Response("no autorizado", { status: 401 });
    }
    return new Response("recurso protegido");
  },
} satisfies ExportedHandler<Env>;
