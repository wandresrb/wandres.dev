function lote(fn) {
  if (Lote) return fn();                    // reentrante
  const cola = Lote = new Set();
  try { return fn(); }
  finally {
    for (const e of cola) {
      cola.delete(e);                        // permite reencolarse mas tarde
      if (e.estado !== LIMPIO) actualizar(e);
    }
    Lote = null;
  }
}
