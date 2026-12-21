@Test
func estadosDeLaPantallaDePedidos() {
  let vacia = PedidosView(
    store: Store(initialState: Pedidos.State(pedidos: [])) { }
  )
  assertSnapshot(of: UIHostingController(rootView: vacia), as: .image(on: .iPhone13))

  let conError = PedidosView(
    store: Store(initialState: Pedidos.State(error: .sinConexion)) { }
  )
  assertSnapshot(of: UIHostingController(rootView: conError), as: .image(on: .iPhone13))

  let largo = PedidosView(
    store: Store(initialState: .conNombreMuyLargo) { }
  )
  assertSnapshot(
    of: UIHostingController(rootView: largo),
    as: .image(on: .iPhone13, traits: .init(preferredContentSizeCategory: .accessibilityExtraLarge))
  )
}
