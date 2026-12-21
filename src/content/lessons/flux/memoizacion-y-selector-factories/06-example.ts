// Composicion: cada nivel memoiza su parte y solo recomputa su rama.
const selectVisibles = createSelector([selectTodos, selectFiltro], filtrar)
const selectOrdenados = createSelector([selectVisibles, selectOrden], ordenar)
const selectPaginados = createSelector([selectOrdenados, selectPagina], paginar)
