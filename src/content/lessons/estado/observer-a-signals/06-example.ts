let observadorActual = null;

function leer(sig) {
  if (observadorActual) {
    observadorActual.deps.add(sig);          // el observador depende de este signal
    sig.observadores.add(observadorActual);  // y el signal lo recordará
  }
  return sig.valor;
}

function ejecutar(observador) {
  observador.deps.clear();     // olvida las dependencias del turno anterior
  observadorActual = observador;
  try { observador.fn(); }     // al correr, cada lectura vuelve a registrarse
  finally { observadorActual = null; }
}
