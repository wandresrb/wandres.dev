let Lote = null;

function lote(fn) {
  if (Lote) return fn();                         // reentrante: nos sumamos al abierto
  const cola = Lote = new Set();
  try { return fn(); }
  finally {
    for (const e of cola) {                      // recoge tambien lo anadido al vaciar
      cola.delete(e);
      if (e.estado !== LIMPIO) actualizar(e);
    }
    Lote = null;
  }
}

function planificar(efecto) {
  if (Lote) Lote.add(efecto);
  else lote(() => Lote.add(efecto));             // una escritura suelta abre su lote
}
