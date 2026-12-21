export default {
  async fetch(request, env, ctx): Promise<Response> {
    const flujo = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [{ role: "user", content: "Explica el modelo de isolates" }],
      max_tokens: 512,
      stream: true,
    });

    return new Response(flujo, {
      headers: {
        "content-type": "text/event-stream",
        "cache-control": "no-cache",
        "connection": "keep-alive",
      },
    });
  },
} satisfies ExportedHandler<Env>;
