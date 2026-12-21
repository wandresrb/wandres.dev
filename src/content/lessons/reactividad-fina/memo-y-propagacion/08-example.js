function actualizar(nodo) {
  if (nodo.estado === QUIZA) {
    for (const f of nodo.fuentes) {
      if (f.fn) actualizar(f);                   // solo las computaciones se resuelven
      if (nodo.estado === SUCIO) break;          // una de ellas cambio de verdad
    }
    if (nodo.estado === QUIZA) {                 // ninguna cambio
      nodo.estado = LIMPIO;
      return;                                     // ni se ejecuta el cuerpo
    }
  }
  if (nodo.estado !== SUCIO) return;

  desatar(nodo);
  const oA = Observador;
  Observador = nodo;
  try {
    const v = nodo.fn(nodo.valor);
    if (nodo.efecto) { nodo.valor = v; return; }
    if (!nodo.iguales(nodo.valor, v)) {          // el valor cambio: la cascada sigue
      nodo.valor = v;
      for (const o of nodo.observadores) {
        if (o.estado >= SUCIO) continue;
        o.estado = SUCIO;                         // ascenso de quiza a sucio
        if (o.efecto) planificar(o);
      }
    }
  } finally {
    Observador = oA;
    nodo.estado = LIMPIO;
  }
}
