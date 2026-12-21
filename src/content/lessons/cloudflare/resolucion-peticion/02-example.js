export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      return new Response("respuesta dinamica");
    }
    // Delega el resto a los ficheros estaticos
    return env.ASSETS.fetch(request);
  },
};
