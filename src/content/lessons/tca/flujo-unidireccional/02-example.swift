struct ContadorView: View {
  let store: StoreOf<Contador>

  var body: some View {
    VStack {
      Text("\(store.cuenta)")        // estado abajo: la vista LEE del store
      HStack {
        Button("-") { store.send(.decremento) }
        Button("+") { store.send(.incremento) }
      }
    }
  }
}
