function raiz(fn) {
  const nodo = { hijos: [], limpiezas: [], fuentes: null };
  const dA = Duenno, oA = Observador;
  Duenno = nodo;
  Observador = null;                              // una raiz no rastrea lo de fuera
  try { return fn(() => desechar(nodo)); }
  finally { Duenno = dA; Observador = oA; }
}
