async webSocketMessage(ws: WebSocket, crudo: string): Promise<void> {
  this.pendientes.push(JSON.parse(crudo));
  // un solo abanico cada cien ms, sin importar cuantos mensajes lleguen
  if ((await this.ctx.storage.getAlarm()) === null) {
    await this.ctx.storage.setAlarm(Date.now() + 100);
  }
}

async alarm(): Promise<void> {
  if (this.pendientes.length === 0) return;
  this.difundir({ tipo: "lote", eventos: this.pendientes });
  this.pendientes = [];
}
