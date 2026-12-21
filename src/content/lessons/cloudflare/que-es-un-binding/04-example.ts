export default {
  async fetch(request, env, ctx): Promise<Response> {
    // env.DB ya es un cliente conectado; no hay cadena que parsear
    const { results } = await env.DB.prepare('SELECT 1').all();
    return Response.json(results);
  },
} satisfies ExportedHandler<Env>;
