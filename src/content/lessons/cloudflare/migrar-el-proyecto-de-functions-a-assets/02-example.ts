export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/usuarios" && request.method === "GET") {
      return Response.json(await listarUsuarios(env));
    }
    const match = url.pathname.match(/^\/api\/usuarios\/([^/]+)$/);
    if (match) {
      return Response.json(await obtenerUsuario(env, match[1]));
    }
    return new Response("No encontrado", { status: 404 });
  },
};
