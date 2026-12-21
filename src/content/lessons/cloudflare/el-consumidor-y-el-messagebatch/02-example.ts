export default {
  async queue(
    batch: MessageBatch<Tarea>,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<void> {
    console.log(`cola ${batch.queue}: ${batch.messages.length} mensajes`);
    for (const mensaje of batch.messages) {
      await procesar(mensaje.body, env);
    }
  },
} satisfies ExportedHandler<Env>;
