// Esquema de la reutilizacion, con la lista de aristas existentes
function seguirConReutilizacion(fuente) {
  const actual = Observador.aristaActual;
  if (actual && actual.fuente === fuente) {
    Observador.aristaActual = actual.siguiente;   // coincide, cero asignaciones
    return;
  }
  desenlazarDesde(Observador.aristaActual);       // divergencia, a partir de aqui se rehace
  enlazarNueva(Observador, fuente);
}
