function actualizar(nodo) {
  if (nodo.estado === QUIZA) {
    for (const f of nodo.fuentes) {
      if (f.fn) actualizar(f);            // <-- garantiza el invariante 2
      if (nodo.estado === SUCIO) break;
    }
    if (nodo.estado === QUIZA) { nodo.estado = LIMPIO; return; }
  }
  if (nodo.estado !== SUCIO) return;
  ejecutar(nodo);
}
