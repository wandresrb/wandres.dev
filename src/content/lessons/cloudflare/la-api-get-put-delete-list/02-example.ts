export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // texto plano: el retorno es string o null
    const nombre = await env.MI_KV.get("usuario:42:nombre");

    // json: KV deserializa y te da el objeto directamente
    const perfil = await env.MI_KV.get("usuario:42", { type: "json" });

    // stream: para valores grandes, sin cargarlos enteros en memoria
    const imagen = await env.MI_KV.get("logo.png", { type: "stream" });

    return Response.json({ nombre, perfil, tieneImagen: imagen !== null });
  },
};
