private permitirPaso(costeEstimado: number): boolean {
  const total = this.state.euros + costeEstimado;
  if (total > this.state.tope) {
    this.broadcast(JSON.stringify({ aviso: "presupuesto de la conversacion agotado" }));
    return false;
  }
  this.setState({ ...this.state, euros: total });
  return true;
}
