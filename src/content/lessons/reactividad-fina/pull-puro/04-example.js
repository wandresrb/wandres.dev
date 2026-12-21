function derivada(fn) {
  const nodo = { fn, valor: undefined, fuentes: [], versiones: [], calculado: false };
  const leer = () => {
    if (nodo.calculado && vigente(nodo)) { seguir(nodo); return nodo.valor; }
    recalcular(nodo);
    seguir(nodo);
    return nodo.valor;
  };
  return leer;
}

function vigente(nodo) {
  for (let i = 0; i < nodo.fuentes.length; i++) {
    const f = nodo.fuentes[i];
    if (f.fn) leer_(f);                        // si es derivada, resuélvela primero
    if (f.version !== nodo.versiones[i]) return false;
  }
  return true;
}
