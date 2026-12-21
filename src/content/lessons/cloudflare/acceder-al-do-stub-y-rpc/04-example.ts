export default {
  async fetch(request, env): Promise<Response> {
    const id = env.CONTADOR.idFromName("global");
    const stub = env.CONTADOR.get(id);
    const total = await stub.incrementar(); // RPC transparente
    return Response.json({ total });
  },
} satisfies ExportedHandler<Env>;
