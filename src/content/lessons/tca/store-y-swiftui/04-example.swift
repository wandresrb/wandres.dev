struct ContadorView: View {
  let store: StoreOf<Contador>

  var body: some View {
    HStack {
      Button("-") { store.send(.decrementarPulsado) }
      Text("\(store.cuenta)")
      Button("+") { store.send(.incrementarPulsado) }
    }
  }
}
