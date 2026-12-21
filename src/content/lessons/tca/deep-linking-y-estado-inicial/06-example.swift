case let .enlaceRecibido(url):
  state.camino = Tienda.State.camino(desde: url)
  return .none
