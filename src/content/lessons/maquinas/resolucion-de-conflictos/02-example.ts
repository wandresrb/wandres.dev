// La forma de la seleccion, simplificada al esqueleto normativo.
function selectTransitions(evento: Evento): Transicion[] {
  const habilitadas: Transicion[] = []
  for (const atomico of estadosAtomicosEnOrdenDocumental()) {
    // se asciende hasta la raiz o hasta encontrar una candidata
    for (const estado of [atomico, ...ancestrosDe(atomico)]) {
      const t = estado.transiciones.find(
        (t) => coincideEvento(t, evento) && guardaSeCumple(t),
      )
      if (t) { habilitadas.push(t); break }
    }
  }
  return removeConflictingTransitions(habilitadas)
}
