@Test
func compraCompleta() async {
  let store = TestStore(initialState: Tienda.State()) {
    Tienda()
  } withDependencies: {
    $0.catalogo.cargar = { [.camiseta] }
    $0.pagos.cobrar = { _ in .exito }
  }
  store.exhaustivity = .off

  await store.send(\.view.aparecio)
  await store.send(\.view.anadirPulsado, Producto.camiseta)
  await store.send(\.view.pagarPulsado)
  await store.receive(\.pagoCompletado) {
    $0.pedidoConfirmado = true
  }
}
