struct ListaView: View {
  @Bindable var store: StoreOf<Lista>

  var body: some View {
    List {
      ForEach(store.scope(state: \.filas, action: \.filas)) { filaStore in
        FilaView(store: filaStore)
      }
      .onDelete { offsets in store.send(.borrar(offsets)) }
      .onMove { origen, destino in store.send(.mover(origen, destino)) }
    }
  }
}
