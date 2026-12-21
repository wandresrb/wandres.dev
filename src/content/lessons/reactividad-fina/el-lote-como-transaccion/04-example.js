let Lote = null;

function lote(fn) {
  if (Lote) return fn();                    // ya hay uno abierto, nos sumamos
  const cola = Lote = new Set();
  try {
    return fn();
  } finally {
    for (const efecto of cola) {
      cola.delete(efecto);
      if (efecto.estado !== LIMPIO) actualizar(efecto);
    }
    Lote = null;
  }
}

function planificar(efecto) {
  if (Lote) Lote.add(efecto);
  else lote(() => Lote.add(efecto));        // una escritura suelta abre su propio lote
}
