function marcar(fuente, estado) {
  for (const obs of fuente.observadores) {
    if (obs.estado >= estado) continue;
    const antes = obs.estado;
    obs.estado = estado;
    if (obs.efecto) planificar(obs);        // ENCOLA, no ejecuta
    if (antes === LIMPIO) marcar(obs, QUIZA);
  }
}
