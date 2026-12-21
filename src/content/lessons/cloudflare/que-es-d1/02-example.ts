export default {
  async fetch(request, env, ctx): Promise<Response> {
    // env.DB es un D1Database: SQLite gestionado, listo para consultar
    const { results } = await env.DB.prepare('SELECT id, titulo FROM articulos LIMIT 10').all();
    return Response.json(results);
  },
} satisfies ExportedHandler<Env>;
