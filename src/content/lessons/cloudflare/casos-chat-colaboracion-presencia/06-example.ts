async alarm(): Promise<void> {
  this.resolverTick();                                  // aplica las intenciones acumuladas
  this.difundir({ tipo: "estado", mundo: this.mundo });

  if (this.ctx.getWebSockets().length > 0) {
    await this.ctx.storage.setAlarm(Date.now() + 100);  // diez ticks por segundo
  }
  // sin jugadores, la partida deja de latir y no cuesta nada
}
