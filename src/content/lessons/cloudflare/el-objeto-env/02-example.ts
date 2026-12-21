export default {
  async fetch(request, env, ctx): Promise<Response> {
    // request: lo que entra. env: tus capacidades. ctx: el ciclo de vida.
    return new Response('Hola desde el edge');
  },
} satisfies ExportedHandler<Env>;
