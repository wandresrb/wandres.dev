export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const usuario = await autenticar(request, env);
    if (!usuario) return new Response("No autorizado", { status: 401 });
    if (await cuotaAgotada(usuario, env)) return new Response("Cuota agotada", { status: 429 });

    const respuesta = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${env.CUENTA}/images/v2/direct_upload`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${env.TOKEN}` },
        body: formulario({
          requireSignedURLs: "true",
          metadata: JSON.stringify({ usuario: usuario.id }),
          expiry: new Date(Date.now() + 10 * 60_000).toISOString(),
        }),
      },
    );

    const { result } = await respuesta.json<RespuestaSubida>();
    await registrarPendiente(usuario, result.id, env);
    return Response.json({ uploadURL: result.uploadURL });
  },
};
