export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);

    if (url.pathname === "/api/config") {
      const tema = await env.CONFIG.get("tema", { cacheTtl: 300 });
      return Response.json({ tema });
    }

    if (url.pathname === "/api/facturas") {
      const { results } = await env.DB.prepare(
        "SELECT id, total, creada FROM facturas ORDER BY creada DESC LIMIT 50",
      ).all();
      return Response.json(results);
    }

    if (url.pathname.startsWith("/api/sala/")) {
      const nombre = url.pathname.split("/").pop()!;
      return env.SALA.get(env.SALA.idFromName(nombre)).fetch(request);
    }

    return new Response("No encontrado", { status: 404 });
  },
};
