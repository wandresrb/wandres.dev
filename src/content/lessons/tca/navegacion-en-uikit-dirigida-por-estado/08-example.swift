let controlador = NavigationStackController(
  path: $store.scope(state: \.camino, action: \.camino)
) {
  RaizViewController(store: store)
}

// dentro de la raiz, para empujar un destino
store.send(.detallePulsado(id: id))
