export default {
  // el cron recibe env en la misma posicion
  async scheduled(controller, env, ctx): Promise<void> {
    await env.MI_KV.put('ultimo-cron', new Date().toISOString());
  },
  // el consumidor de una cola, igual
  async queue(batch, env, ctx): Promise<void> {
    for (const mensaje of batch.messages) {
      await env.DB.prepare('INSERT INTO eventos (dato) VALUES (?)').bind(mensaje.body).run();
    }
  },
} satisfies ExportedHandler<Env>;
