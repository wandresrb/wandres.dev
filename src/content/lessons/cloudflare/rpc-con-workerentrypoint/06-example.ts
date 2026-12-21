export default {
  async fetch(request, env): Promise<Response> {
    const token = request.headers.get("authorization") ?? "";
    const { valido, usuario } = await env.AUTH.verificar(token);
    if (!valido) return new Response("no autorizado", { status: 401 });
    return Response.json({ hola: usuario });
  },
} satisfies ExportedHandler<Env>;
