#Preview("Estado vacío") {
  PedidosView(
    store: Store(initialState: Pedidos.State(pedidos: [])) {
      Pedidos()
    } withDependencies: {
      $0.pedidosCliente = .previewValue
    }
  )
}
