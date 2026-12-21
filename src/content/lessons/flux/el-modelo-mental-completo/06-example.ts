// La frontera de lectura tiene tres niveles, y solo el tercero necesita cache.
const selectFiltro = (s: RootState) => s.tareas.filtro          // acceso directo
const selectIds = (s: RootState) => s.tareas.ids                // acceso directo

const selectVisibles = createSelector(                          // derivacion memoizada
  [selectIds, selectEntidades, selectFiltro],
  (ids, entidades, filtro) => ids.map((id) => entidades[id]).filter((t) => coincide(t, filtro)),
)
