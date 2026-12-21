async webSocketMessage(ws: WebSocket, crudo: string): Promise<void> {
  const op = JSON.parse(crudo) as { base: number; cambio: Cambio };
  let version = (await this.ctx.storage.get<number>("version")) ?? 0;

  // el hilo unico decide el orden canonico: no hay carrera posible
  const aplicada = this.aplicarSobre(op.cambio, op.base, version);
  version += 1;
  await this.ctx.storage.put("version", version);

  this.difundir({ tipo: "op", version, cambio: aplicada });
}
