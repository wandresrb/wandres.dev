// Redux: composicion de selectores memoizados es tambien un grafo de derivacion
const selectVisibles = createSelector([selectItems, selectFiltro], filtrar);
const selectTotal = createSelector([selectVisibles], sumarPrecios); // memo sobre memo
