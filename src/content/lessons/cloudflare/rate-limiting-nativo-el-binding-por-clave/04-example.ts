export default {
  async fetch(request, env): Promise<Response> {
    const ip = request.headers.get("CF-Connecting-IP") ?? "desconocida";
    const { success } = await env.LIMITE_API.limit({ key: ip });

    if (!success) {
      return new Response("Demasiadas peticiones", {
        status: 429,
        headers: { "Retry-After": "60", "Cache-Control": "no-store" },
      });
    }

    return new Response("ok");
  },
} satisfies ExportedHandler<Env>;
