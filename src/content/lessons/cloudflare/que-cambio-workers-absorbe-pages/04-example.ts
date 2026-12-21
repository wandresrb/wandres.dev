export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      const { results } = await env.DB.prepare("SELECT * FROM notas").all();
      return Response.json(results);
    }
    return env.ASSETS.fetch(request);
  },
};
