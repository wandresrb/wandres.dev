export default {
  async fetch(request, env, ctx): Promise<Response> {
    // cada propiedad de env es un cliente vivo del tipo del recurso
    const sesion = await env.MI_KV.get('sesion:123');
    const { results } = await env.DB.prepare('SELECT * FROM tareas').all();
    const modo = env.MODO; // esto si es una cadena: una var o un secreto

    return Response.json({ sesion, tareas: results, modo });
  },
} satisfies ExportedHandler<Env>;
