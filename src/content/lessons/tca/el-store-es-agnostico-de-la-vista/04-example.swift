struct ContadorView: View {
  let store: StoreOf<Contador>

  var body: some View {
    VStack {
      Text("\(store.cuenta)")
      Button("Incrementar") { store.send(.incrementarPulsado) }
      if store.cargando { ProgressView() }
    }
  }
}
