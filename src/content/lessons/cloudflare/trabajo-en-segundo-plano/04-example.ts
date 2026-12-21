export default {
  async queue(lote: MessageBatch<Tarea>, env: Env): Promise<void> {
    for (const mensaje of lote.messages) {
      try {
        await procesar(mensaje.body, env);
        mensaje.ack();
      } catch (error) {
        if (mensaje.attempts >= 3) mensaje.ack();
        else mensaje.retry({ delaySeconds: 2 ** mensaje.attempts * 10 });
      }
    }
  },
};
