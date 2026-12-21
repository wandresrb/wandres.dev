export default {
  async fetch(req: Request, env: Env) {
    const trabajo = await req.json<{ documento: string }>();

    // Lo pesado no se hace aqui: se delega y se responde de inmediato.
    const id = await env.PROCESAR.create({ params: trabajo });
    return Response.json({ estado: "aceptado", id: id.id }, { status: 202 });
  },
} satisfies ExportedHandler<Env>;
