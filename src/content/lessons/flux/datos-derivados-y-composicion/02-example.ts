// Cada derivado se apoya en el anterior: un grafo de dependencias.
const selectVisibles = createSelector(
  [selectTareas, selectFiltro],
  (tareas, filtro) => tareas.filter((t) => t.estado === filtro),
)

const selectVisiblesOrdenadas = createSelector(
  [selectVisibles, selectOrden],           // reutiliza el derivado de arriba
  (visibles, orden) => [...visibles].sort(orden),
)

// createStructuredSelector: agrupa varios en un objeto de resultado.
const selectVistaLista = createStructuredSelector({
  items: selectVisiblesOrdenadas,
  total: selectNumTareas,
})
