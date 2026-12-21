export default {
  async fetch(request, env): Promise<Response> {
    const { valido, usuario } = await env.AUTH.verificar(
      request.headers.get("authorization") ?? "",
    );
    if (!valido) return new Response("no autorizado", { status: 401 });

    // los especialistas independientes se invocan en paralelo
    const [perfil, miniatura] = await Promise.all([
      env.API.perfilDe(usuario),
      env.IMG.miniatura(usuario),
    ]);
    return Response.json({ perfil, miniatura });
  },
} satisfies ExportedHandler<Env>;
