struct ListaView: View {
  @Bindable var store: StoreOf<Lista>

  var body: some View {
    List(store.items) { item in
      Button(item.titulo) { store.send(.filaTocada(item.id)) }
    }
    .sheet(item: $store.scope(state: \.detalle, action: \.detalle)) { store in
      DetalleView(store: store)
    }
  }
}
