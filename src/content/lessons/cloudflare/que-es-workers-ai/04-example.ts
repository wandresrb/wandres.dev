export default {
  async fetch(request, env, ctx): Promise<Response> {
    const salida = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      prompt: "Explica en una frase que es el edge",
    });
    return Response.json(salida);
  },
} satisfies ExportedHandler<Env>;
