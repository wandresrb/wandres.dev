export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const clave = new URL(request.url).pathname.slice(1);
    if (!(await autorizado(request, env))) return new Response("prohibido", { status: 403 });
    const obj = await env.BUCKET.get(clave);
    if (obj === null) return new Response("no encontrado", { status: 404 });
    const headers = new Headers();
    obj.writeHttpMetadata(headers);
    headers.set("cache-control", "public, max-age=31536000, immutable");
    return new Response(obj.body, { headers });
  },
} satisfies ExportedHandler<Env>;
