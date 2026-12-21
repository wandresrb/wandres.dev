interface Historial<T> {
  pasado: T[]
  presente: T
  futuro: T[]
}

// Todo el algoritmo cabe aqui. No hay inversas, no hay parches, no hay diffs.
function deshacer<T>(h: Historial<T>): Historial<T> {
  if (h.pasado.length === 0) return h
  const anterior = h.pasado[h.pasado.length - 1]
  return {
    pasado: h.pasado.slice(0, -1),
    presente: anterior,
    futuro: [h.presente, ...h.futuro],
  }
}
