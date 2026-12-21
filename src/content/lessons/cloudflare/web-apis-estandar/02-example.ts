export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/salud") {
      return new Response("ok", { status: 200 });
    }
    return new Response("no encontrado", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
