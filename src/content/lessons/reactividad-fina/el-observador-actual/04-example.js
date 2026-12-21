function leer(fuente) {
  if (Observador) {
    Observador.fuentes.add(fuente);
    fuente.observadores.add(Observador);
  }
  return fuente.valor;
}
