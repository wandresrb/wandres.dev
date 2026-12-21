function ejecutar(nodo) {
  desatar(nodo);
  const anterior = Observador;
  Observador = nodo;
  try {
    const v = nodo.fn();
    if (nodo.efecto) { nodo.valor = v; return; }
    if (!nodo.iguales(nodo.valor, v)) {          // el valor cambio de verdad
      nodo.valor = v;
      for (const o of nodo.observadores) {
        if (o.estado >= SUCIO) continue;
        o.estado = SUCIO;                         // ahora si, seguro
        if (o.efecto) planificar(o);
      }
    }
  } finally {
    Observador = anterior;
    nodo.estado = LIMPIO;
  }
}
