case let .borrar(offsets):
  let visibles = state.filasVisibles
  for indice in offsets {
    state.filas.remove(id: visibles[indice].id)
  }
  return .none
