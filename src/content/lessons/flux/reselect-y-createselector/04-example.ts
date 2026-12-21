import { createSelector, lruMemoize } from '@reduxjs/toolkit'

// Patron factory: una instancia de selector por consumidor.
const makeSelectTotalPorCategoria = () =>
  createSelector(
    [(s: RootState) => s.items, (_s: RootState, cat: string) => cat],
    (items, cat) => items.filter((i) => i.cat === cat).length,
  )

// Afinar: volver al memoizador clasico de tamano uno, con LRU explicito.
const selectCaro = createSelector(
  [selectA, selectB],
  (a, b) => calcular(a, b),
  { memoize: lruMemoize, memoizeOptions: { maxSize: 10 } },
)
