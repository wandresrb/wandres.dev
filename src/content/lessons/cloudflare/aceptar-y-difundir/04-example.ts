private difundir(mensaje: unknown, excepto?: WebSocket): void {
  const carga = JSON.stringify(mensaje);           // se serializa una sola vez
  for (const socket of this.sesiones.keys()) {
    if (socket === excepto) continue;
    try {
      socket.send(carga);
    } catch {
      this.salir(socket);                          // el canal ya estaba roto
    }
  }
}
