export default {
  // 1. cron: dirigido por el tiempo. Se dispara y reparte trabajo
  async scheduled(event: ScheduledEvent, env: Env) {
    const cuentas = await listarCuentasActivas(env);
    await env.COLA.sendBatch(cuentas.map((c) => ({ body: c.id })));
  },

  // 2. Queue: dirigido por el mensaje. Absorbe carga con reintentos
  async queue(batch: MessageBatch<string>, env: Env) {
    for (const msg of batch.messages) {
      // 3. Workflow: dirigido por el proceso. Uno durable por elemento
      await env.FACTURAR.create({ params: { cuentaId: msg.body } });
      msg.ack();
    }
  },
};
