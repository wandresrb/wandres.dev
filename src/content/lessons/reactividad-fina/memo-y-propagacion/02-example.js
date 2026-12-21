const LIMPIO = 0, QUIZA = 1, SUCIO = 2;

function marcar(fuente, estado) {
  for (const obs of fuente.observadores) {
    if (obs.estado >= estado) continue;          // nunca degradar ni repetir
    const antes = obs.estado;
    obs.estado = estado;
    if (obs.efecto) planificar(obs);             // los efectos hay que ejecutarlos
    if (antes === LIMPIO) marcar(obs, QUIZA);    // los nietos, solo quiza
  }
}
