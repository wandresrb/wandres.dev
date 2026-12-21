// Fase 1: marcar y contar
function marcarConConteo(fuente) {
  for (const obs of fuente.observadores) {
    obs.pendientes = (obs.pendientes ?? 0) + 1;
    if (obs.pendientes === 1) marcarConConteo(obs);   // primera vez, propaga
  }
}

// Fase 2: procesar solo los que ya no esperan a nadie
function resolver(nodo) {
  const cambio = ejecutarSiHaceFalta(nodo);
  for (const obs of nodo.observadores) {
    obs.pendientes--;
    if (obs.pendientes === 0) resolver(obs);          // ya estan todas sus fuentes
  }
}
