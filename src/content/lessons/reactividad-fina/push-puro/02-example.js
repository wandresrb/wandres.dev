function fuente(inicial) {
  const nodo = { valor: inicial, observadores: new Set() };
  const leer = () => { seguir(nodo); return nodo.valor; };
  leer.set = (v) => {
    if (Object.is(nodo.valor, v)) return;
    nodo.valor = v;
    for (const o of [...nodo.observadores]) recalcular(o);   // cascada inmediata
  };
  return leer;
}

function recalcular(nodo) {
  desatar(nodo);
  const anterior = Observador;
  Observador = nodo;
  try { nodo.valor = nodo.fn(); } finally { Observador = anterior; }
  for (const o of [...nodo.observadores ?? []]) recalcular(o);   // sigue empujando
}
