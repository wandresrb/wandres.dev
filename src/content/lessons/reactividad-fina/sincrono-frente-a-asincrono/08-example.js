let vaciador = (vaciar) => vaciar();                    // sincrono

function usarVaciadoAsincrono() {
  let programado = false;
  vaciador = (vaciar) => {
    if (programado) return;
    programado = true;
    queueMicrotask(() => { programado = false; vaciar(); });
  };
}

function lote(fn) {
  if (Lote) return fn();
  const cola = Lote = new Set();
  try { return fn(); }
  finally { Lote = null; vaciador(() => vaciarCola(cola)); }
}
