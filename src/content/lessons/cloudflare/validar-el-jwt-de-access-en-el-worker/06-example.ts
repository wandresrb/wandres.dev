export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const claims = await identidad(request);
    if (!claims) return new Response("no autorizado", { status: 403 });
    const usuario = await resolverUsuario(env, claims.sub ?? claims.common_name!);
    return manejar(request, env, usuario);
  },
} satisfies ExportedHandler<Env>;
