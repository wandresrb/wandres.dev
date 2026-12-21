private repetida(herramienta: string, argumentos: unknown): boolean {
  const huella = `${herramienta}:${JSON.stringify(argumentos)}`;
  const vistas = this.state.huellas ?? [];
  if (vistas.includes(huella)) return true;
  this.setState({ ...this.state, huellas: [...vistas.slice(-9), huella] });
  return false;
}
