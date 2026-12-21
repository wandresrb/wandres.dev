export default {
  async queue(batch: MessageBatch, env: Env): Promise<void> {
    for (const mensaje of batch.messages) {
      await env.DB.prepare(
        "INSERT INTO fallidos (id, cuerpo, encolado) VALUES (?, ?, ?)",
      )
        .bind(mensaje.id, JSON.stringify(mensaje.body), mensaje.timestamp.toISOString())
        .run();
      mensaje.ack();
    }
    await avisarAlEquipo(batch.messages.length, env);
  },
} satisfies ExportedHandler<Env>;
