function raiz(fn) {
  const nodo = { hijos: [], limpiezas: [], fuentes: null };
  const duennoAnterior = Duenno, obsAnterior = Observador;
  Duenno = nodo;
  Observador = null;              // una raiz no rastrea nada de fuera
  try {
    return fn(() => desechar(nodo));
  } finally {
    Duenno = duennoAnterior;
    Observador = obsAnterior;
  }
}
