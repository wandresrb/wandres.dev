function marcar(nodo, estado) {
  for (const obs of nodo.observadores) {
    if (obs.estado >= estado) continue;
    const antes = obs.estado;
    obs.estado = estado;
    if (obs.efecto) planificar(obs);
    if (antes === LIMPIO) marcar(obs, QUIZA);   // <-- solo si venia de limpio
  }
}
