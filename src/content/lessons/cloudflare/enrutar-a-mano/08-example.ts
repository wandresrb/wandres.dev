export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);

    switch (pathname) {
      case "/":
        return new Response("Inicio");
      case "/salud":
        return Response.json({ estado: "ok" });
      case "/hora":
        return new Response(new Date().toISOString());
      default:
        return new Response("No encontrado", { status: 404 });
    }
  },
};
