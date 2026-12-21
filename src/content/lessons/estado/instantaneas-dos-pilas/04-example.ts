function registrar<T>(h: Historial<T>, siguiente: T): Historial<T> {
  if (Object.is(siguiente, h.presente)) return h  // nada cambio, no ensucies
  return { pasado: [...h.pasado, h.presente], presente: siguiente, futuro: [] }
}

function deshacer<T>(h: Historial<T>): Historial<T> {
  if (h.pasado.length === 0) return h
  const anterior = h.pasado[h.pasado.length - 1]
  return {
    pasado: h.pasado.slice(0, -1),
    presente: anterior,
    futuro: [...h.futuro, h.presente],
  }
}

function rehacer<T>(h: Historial<T>): Historial<T> {
  if (h.futuro.length === 0) return h
  const siguiente = h.futuro[h.futuro.length - 1]
  return {
    pasado: [...h.pasado, h.presente],
    presente: siguiente,
    futuro: h.futuro.slice(0, -1),
  }
}
