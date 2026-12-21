function leerDerivada(nodo) {
  if (nodo.estado !== LIMPIO) actualizar(nodo);
  seguir(nodo);
  return nodo.valor;
}

function actualizar(nodo) {
  if (nodo.estado === QUIZA) {
    for (const f of nodo.fuentes) {
      if (f.fn) actualizar(f);                 // resuelve las derivaciones de arriba
      if (nodo.estado === SUCIO) break;        // una de ellas cambio de verdad
    }
    if (nodo.estado === QUIZA) {               // ninguna cambio
      nodo.estado = LIMPIO;
      return;                                   // no se recalcula nada
    }
  }
  if (nodo.estado !== SUCIO) return;
  ejecutar(nodo);
}
