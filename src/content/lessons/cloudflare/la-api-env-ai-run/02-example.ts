export default {
  async fetch(request, env, ctx): Promise<Response> {
    const salida = await env.AI.run(
      "@cf/meta/llama-3.1-8b-instruct",
      { prompt: "Resume en dos frases que es un isolate de V8" },
      { gateway: { id: "mi-gateway" } },
    );

    return Response.json(salida);
  },
} satisfies ExportedHandler<Env>;
