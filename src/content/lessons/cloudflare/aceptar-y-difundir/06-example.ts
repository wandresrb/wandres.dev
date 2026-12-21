private salir(socket: WebSocket): void {
  const sesion = this.sesiones.get(socket);
  if (!sesion) return;                       // ya lo habiamos retirado antes
  this.sesiones.delete(socket);
  try {
    socket.close(1000, "adios");
  } catch {
    // ya estaba cerrado por el otro extremo
  }
  this.difundir({ tipo: "sale", usuario: sesion.usuario });
}
