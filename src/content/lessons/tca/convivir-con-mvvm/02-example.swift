struct DetallePuente: View {
  @State private var store: StoreOf<Detalle>
  let alCerrar: (Resultado) -> Void

  init(pedido: Pedido, alCerrar: @escaping (Resultado) -> Void) {
    _store = State(wrappedValue: Store(initialState: Detalle.State(pedido: pedido)) { Detalle() })
    self.alCerrar = alCerrar
  }

  var body: some View {
    DetalleView(store: store)
      .onChange(of: store.resultado) { _, valor in
        if let valor { alCerrar(valor) }
      }
  }
}
