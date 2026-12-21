let store = TestStore(initialState: Tienda.State()) { Tienda() }

await store.send(.camino(.push(id: 0, state: .producto(Producto.State(id: 7))))) {
  $0.camino[id: 0] = .producto(Producto.State(id: 7))
}
await store.send(.camino(.element(id: 0, action: .producto(.comprarPulsado))))
await store.receive(\.pedidoCreado) {
  $0.camino.append(.confirmacion(Confirmacion.State(pedido: .stub)))
}
await store.send(.camino(.element(id: 1, action: .confirmacion(.hechoPulsado))))
await store.receive(\.camino.popFrom) {
  $0.camino.removeLast()
}
