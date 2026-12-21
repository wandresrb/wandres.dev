case let .respuesta(articulos):
  let nuevos = IdentifiedArrayOf(uniqueElements: articulos)
  guard nuevos != state.articulos else { return .none }
  state.articulos = nuevos
  return .none
