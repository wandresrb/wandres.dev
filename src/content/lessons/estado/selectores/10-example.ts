// Composicion: la salida de un selector memoizado alimenta a otro
const selectVisibles = createSelector([selectItems, selectFiltro], filtrar);
const selectTotal = createSelector([selectVisibles], sumarPrecios);
const selectResumen = createSelector(
  [selectVisibles, selectTotal],
  (visibles, total) => ({ cuantos: visibles.length, total })
);
