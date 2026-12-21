export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // request.body es un ReadableStream: no se bufferiza nada en el isolate.
    const objeto = await env.BUCKET.put("subida.bin", request.body, {
      httpMetadata: { contentType: request.headers.get("content-type") ?? "application/octet-stream" },
    });
    return Response.json({ clave: objeto.key, tamano: objeto.size });
  },
} satisfies ExportedHandler<Env>;
