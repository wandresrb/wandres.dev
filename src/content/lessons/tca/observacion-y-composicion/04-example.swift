struct PadreView: View {
  @Bindable var store: StoreOf<Padre>

  var body: some View {
    List {
      CabeceraView(store: store.scope(state: \.cabecera, action: \.cabecera))
      ForEach(store.scope(state: \.filas, action: \.filas)) { filaStore in
        FilaView(store: filaStore)
      }
    }
    .sheet(item: $store.scope(state: \.destino?.detalle, action: \.destino.detalle)) { detalleStore in
      DetalleView(store: detalleStore)
    }
  }
}
