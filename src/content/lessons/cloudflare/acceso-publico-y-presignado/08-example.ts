// El Worker autoriza y firma; no toca el fichero.
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const usuario = await autenticar(request, env);
    if (!usuario) return new Response("no autorizado", { status: 401 });
    const clave = `usuarios/${usuario.id}/${crypto.randomUUID()}`;
    const url = await firmarSubida(env, clave);   // devuelve una URL presignada
    return Response.json({ url, clave });
  },
} satisfies ExportedHandler<Env>;
