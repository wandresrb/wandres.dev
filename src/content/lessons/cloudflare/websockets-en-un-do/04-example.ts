export default {
  async fetch(request, env): Promise<Response> {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Se esperaba un WebSocket", { status: 426 });
    }
    const id = env.SALA.idFromName("sala:general");
    return env.SALA.get(id).fetch(request);
  },
} satisfies ExportedHandler<Env>;
