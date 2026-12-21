function seguir(fuente) {
  if (!Observador) return;              // lectura fuera de ambito reactivo
  Observador.fuentes.add(fuente);       // hacia atras
  fuente.observadores.add(Observador);  // hacia adelante
}
