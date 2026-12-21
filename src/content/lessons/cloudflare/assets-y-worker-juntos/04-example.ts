export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      return Response.json({ usuarios: [] });
    }
    return new Response("No encontrado", { status: 404 });
  },
};
