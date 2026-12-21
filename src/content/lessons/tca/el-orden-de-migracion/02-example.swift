func testCarritoNoDuplicaAlReintentar() async {
  let store = TestStore(initialState: Carrito.State(lineas: [.muestra], reintentando: true)) {
    Carrito()
  } withDependencies: {
    $0.pedidos.confirmar = { _ in .muestra }
  }
  await store.send(.confirmarPulsado)
  await store.receive(\.confirmacionRecibida) { $0.reintentando = false }
}
