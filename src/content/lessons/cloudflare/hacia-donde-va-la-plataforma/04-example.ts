// Un agente es un Durable Object: identidad estable, estado propio, un hilo.
export class Asistente extends Agent<Env, EstadoAsistente> {
  async onMessage(mensaje: string) {
    this.setState({ ...this.state, turnos: this.state.turnos + 1 });
    if (this.state.gastoAcumulado > this.state.presupuesto) {
      return "presupuesto agotado para esta sesion";
    }
    return this.responderConHerramientas(mensaje);
  }

  async alarm() {
    await this.compactarMemoria(); // el agente sigue vivo sin nadie hablandole
  }
}
