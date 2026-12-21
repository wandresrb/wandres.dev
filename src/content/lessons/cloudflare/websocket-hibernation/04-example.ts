private difundir(mensaje: unknown, excepto?: WebSocket): void {
  const carga = JSON.stringify(mensaje);
  for (const ws of this.ctx.getWebSockets()) {   // la sala vive en la plataforma
    if (ws === excepto) continue;
    try {
      ws.send(carga);
    } catch {
      // el canal ya estaba roto; webSocketClose se encargara
    }
  }
}
