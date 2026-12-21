function lote(fn) {
  if (Lote) return fn();
  const cola = Lote = new Set();
  try { return fn(); }
  finally {
    let vueltas = 0;
    for (const e of cola) {
      if (++vueltas > 10000) {
        cola.clear();
        Lote = null;
        throw new Error('bucle infinito: un efecto escribe una fuente que lee');
      }
      cola.delete(e);
      if (e.estado !== LIMPIO) actualizar(e);
    }
    Lote = null;
  }
}
