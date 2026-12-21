type Historial<T> = {
  pasado: T[]     // estados anteriores, el mas reciente al final
  presente: T     // el estado visible ahora mismo
  futuro: T[]     // estados deshechos, el mas proximo al final
}

const nuevo = <T,>(inicial: T): Historial<T> => ({
  pasado: [],
  presente: inicial,
  futuro: [],
})
