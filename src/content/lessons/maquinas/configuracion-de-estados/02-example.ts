// El dominio decide todo lo demas: quien sale, quien entra, que entry se repite.
function getTransitionDomain(t: Transicion): EstadoCompuesto {
  const destinos = getEffectiveTargetStates(t)
  if (destinos.length === 0) return t.origen
  if (t.tipo === 'internal' && esCompuesto(t.origen) &&
      destinos.every((d) => esDescendienteDe(d, t.origen))) {
    return t.origen
  }
  return findLCCA([t.origen, ...destinos]) // ancestro compuesto comun mas bajo
}
