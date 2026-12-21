export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/privado/") && !(await autorizado(request, env))) {
      return new Response("No autorizado", { status: 401 });
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
