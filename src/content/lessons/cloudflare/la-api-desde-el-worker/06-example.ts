export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const objeto = await env.BUCKET.get("video.mp4");
    if (objeto === null) {
      return new Response("no encontrado", { status: 404 });
    }
    const headers = new Headers();
    objeto.writeHttpMetadata(headers);       // vuelca contentType, cacheControl...
    headers.set("etag", objeto.httpEtag);    // el etag entrecomillado, listo para cabecera
    return new Response(objeto.body, { headers });
  },
} satisfies ExportedHandler<Env>;
