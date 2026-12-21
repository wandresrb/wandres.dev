function sinSeguir(fn) {
  const anterior = Observador;
  Observador = null;
  try { return fn(); } finally { Observador = anterior; }
}
