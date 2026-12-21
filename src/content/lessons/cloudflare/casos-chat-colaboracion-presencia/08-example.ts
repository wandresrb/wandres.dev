async notificar(aviso: Aviso): Promise<void> {
  const sockets = this.ctx.getWebSockets();
  if (sockets.length === 0) {
    // ausente: el objeto hace de buzon durable hasta que vuelva
    await this.ctx.storage.put(`pendiente:${aviso.id}`, aviso);
    return;
  }
  const carga = JSON.stringify(aviso);
  for (const ws of sockets) ws.send(carga);
}
