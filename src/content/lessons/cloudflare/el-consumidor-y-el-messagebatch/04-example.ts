async queue(batch: MessageBatch<Tarea>, env: Env): Promise<void> {
  for (const mensaje of batch.messages) {
    try {
      await procesar(mensaje.body, env);
      mensaje.ack(); // este ya esta hecho, pase lo que pase con el resto
    } catch (error) {
      console.error(`fallo ${mensaje.id} intento ${mensaje.attempts}`, error);
      mensaje.retry(); // solo este vuelve a la cola
    }
  }
}
