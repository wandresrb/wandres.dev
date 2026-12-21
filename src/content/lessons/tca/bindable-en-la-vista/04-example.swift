struct ResumenView: View {
  let store: StoreOf<Perfil>            // solo lee y envia
  var body: some View {
    VStack {
      Text(store.nombre)
      Button("Editar") { store.send(.editarPulsado) }
    }
  }
}
