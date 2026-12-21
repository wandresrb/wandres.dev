function* candidatos(h) {
  // Fase 1: borrar bloques contiguos, de grandes a pequenos.
  for (let n = h.length; n >= 1; n = Math.floor(n / 2)) {
    for (let i = 0; i + n <= h.length; i += 1) {
      yield [...h.slice(0, i), ...h.slice(i + n)];
    }
    if (n === 1) break;
  }
  // Fase 2: acercar cada campo numerico a cero.
  for (let i = 0; i < h.length; i += 1) {
    const ev = h[i];
    for (const campo of ['indice', 'destino', 'replica']) {
      if (typeof ev[campo] === 'number' && ev[campo] > 0) {
        const copia = h.slice();
        copia[i] = { ...ev, [campo]: ev[campo] - 1 };
        yield copia;
      }
    }
    if (ev.op && ev.op.valor > 0) {
      const copia = h.slice();
      copia[i] = { ...ev, op: { ...ev.op, valor: ev.op.valor - 1 } };
      yield copia;
    }
  }
}
