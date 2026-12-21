export class AgenteSoporte extends Agent<Env, Estado> {
  async onMessage(conexion: Connection, mensaje: string) {
    await this.schedule(60 * 60 * 24 * 3, "revisarPedido", { pedido: "A-1001" });
  }

  async revisarPedido(datos: { pedido: string }) {
    const estado = await this.env.PEDIDOS.consultar(datos.pedido);
    if (estado === "retenido") {
      this.broadcast(JSON.stringify({ aviso: "tu pedido sigue retenido", ...datos }));
    }
  }
}
