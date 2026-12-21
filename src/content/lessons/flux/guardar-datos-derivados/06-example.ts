// Excepcion legitima: el propietario mantiene fuente e indice a la vez.
articulosSlice.reducers = {
  articuloAgregado(e, a) {
    e.entidades[a.payload.id] = a.payload
    e.ids.push(a.payload.id) // el invariante no se puede eludir desde fuera
  },
}

// Selector con argumento: una fabrica por consumidor evita que dos
// componentes con filtros distintos se invaliden mutuamente la cache.
const makeSelectPorEstado = () =>
  createSelector(
    [selectArticulos, (_: RootState, estado: string) => estado],
    (articulos, estado) => articulos.filter((a) => a.estado === estado),
  )
