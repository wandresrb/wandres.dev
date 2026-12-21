export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/privado/")) {
      if (!estaAutenticado(request)) {
        return new Response("Prohibido", { status: 403 });
      }
    }
    // Delega el resto en la maquinaria de assets
    return env.ASSETS.fetch(request);
  },
};
