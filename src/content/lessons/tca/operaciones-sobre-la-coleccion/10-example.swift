struct ListaView: View {
  @Bindable var store: StoreOf<Lista>

  var body: some View {
    List {
      ForEach(store.scope(state: \.filasVisibles, action: \.filas)) { filaStore in
        FilaView(store: filaStore)
      }
      .onDelete { store.send(.borrar($0)) }
    }
    .toolbar {
      Picker("Filtro", selection: $store.filtro.sending(\.filtroCambio)) {
        Text("Todas").tag(Filtro.todas)
        Text("Pendientes").tag(Filtro.pendientes)
      }
    }
  }
}
