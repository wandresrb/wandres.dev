async webSocketMessage(ws: WebSocket, mensaje: string): Promise<void> {
  const datos = ws.deserializeAttachment() as { usuario: string };
  const evento = { tipo: "chat", de: datos.usuario, texto: mensaje, ts: Date.now() };

  this.ctx.storage.sql.exec(
    "INSERT INTO mensajes (autor, texto, ts) VALUES (?, ?, ?)",
    datos.usuario, mensaje, evento.ts,
  );
  this.difundir(evento);
}
