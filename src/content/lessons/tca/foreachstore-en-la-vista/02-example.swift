struct ListaView: View {
  let store: StoreOf<Lista>

  var body: some View {
    List {
      ForEach(store.scope(state: \.filas, action: \.filas)) { filaStore in
        FilaView(store: filaStore)
      }
    }
  }
}

struct FilaView: View {
  let store: StoreOf<Fila>

  var body: some View {
    HStack {
      Text(store.texto)
      Spacer()
      Text("\(store.segundos)s").monospacedDigit()
    }
    .onAppear { store.send(.alAparecer) }
  }
}
