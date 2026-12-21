struct FilaView: View {
  let store: StoreOf<Fila>

  var body: some View {
    let _ = Self._printChanges()
    HStack {
      Text(store.titulo)
      Spacer()
      if store.destacada { Image(systemName: "star.fill") }
    }
  }
}
