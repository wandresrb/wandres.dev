let Lote = null;   // la cola de efectos pendientes, o null si no hay lote

function lote(fn) {
  if (Lote) return fn();               // ya hay uno abierto, nos sumamos
  const cola = Lote = new Set();
  try { return fn(); }
  finally {
    for (const e of cola) { cola.delete(e); ejecutar(e); }
    Lote = null;
  }
}
