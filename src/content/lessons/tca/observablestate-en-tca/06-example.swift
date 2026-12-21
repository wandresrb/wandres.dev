struct PerfilView: View {
  let store: StoreOf<Perfil>

  var body: some View {
    VStack {
      Text(store.nombre)
      if store.noLeidos > 0 {
        Badge(cuenta: store.noLeidos)
      }
      Button("Saludar") { store.send(.saludoPulsado) }
    }
  }
}
