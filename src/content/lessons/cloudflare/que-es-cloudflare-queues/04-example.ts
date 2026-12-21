export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const usuario = await crearUsuario(request, env);
    // el trabajo pesado sale del camino de la peticion
    await env.TAREAS.send({ tipo: "bienvenida", usuarioId: usuario.id });
    return Response.json({ id: usuario.id }, { status: 202 });
  },

  async queue(batch: MessageBatch, env: Env): Promise<void> {
    for (const mensaje of batch.messages) {
      await procesar(mensaje.body, env);
      mensaje.ack();
    }
  },
} satisfies ExportedHandler<Env>;
