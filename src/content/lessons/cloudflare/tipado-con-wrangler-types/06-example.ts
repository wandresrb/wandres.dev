export default {
  async fetch(request, env, ctx): Promise<Response> {
    // env.DB autocompleta y expone prepare; env.DBB no existe: error de compilacion
    const { results } = await env.DB.prepare('SELECT 1').all();
    return Response.json(results);
  },
} satisfies ExportedHandler<Env>;
