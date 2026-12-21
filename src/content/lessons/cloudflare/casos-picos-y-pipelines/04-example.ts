async queue(batch: MessageBatch<Aviso>, env: Env): Promise<void> {
  for (const m of batch.messages) {
    try {
      const cuerpo = JSON.stringify(m.body.evento);
      const respuesta = await fetch(m.body.url, {
        method: "POST",
        headers: { "x-firma": await firmar(cuerpo, env.SECRETO) },
        body: cuerpo,
        signal: AbortSignal.timeout(5000),
      });
      if (respuesta.status >= 500) throw new Error(`origen ${respuesta.status}`);
      m.ack(); // incluso un 4xx se confirma: no mejorara reintentando
    } catch {
      m.retry({ delaySeconds: Math.min(2 ** m.attempts * 15, 3600) });
    }
  }
}
