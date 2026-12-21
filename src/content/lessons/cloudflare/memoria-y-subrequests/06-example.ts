export default {
  async fetch(request, env): Promise<Response> {
    const objeto = await env.MI_BUCKET.get("video-grande.mp4");
    if (!objeto) return new Response("no encontrado", { status: 404 });

    // el cuerpo fluye a traves del Worker: no se acumula en los 128 MB
    return new Response(objeto.body, {
      headers: { "content-type": "video/mp4" },
    });
  },
};
