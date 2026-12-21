export default {
  async fetch(request, env): Promise<Response> {
    const salida = await env.AI.run(
      "@cf/meta/llama-4-scout-17b-16e-instruct",
      { prompt: "Explica que es un proxy de IA" },
      { gateway: { id: "mi-gateway", skipCache: false } },
    );
    return Response.json(salida);
  },
} satisfies ExportedHandler<Env>;
