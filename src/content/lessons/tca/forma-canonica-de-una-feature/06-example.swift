struct PerfilView: View {
  let store: StoreOf<Perfil>

  var body: some View {
    Form {
      if store.cargando {
        ProgressView()
      } else {
        Text(store.nombre)
      }
      if let error = store.error {
        Text(error).foregroundStyle(.red)
        Button("Reintentar") { store.send(.reintentarPulsado) }
      }
    }
    .onAppear { store.send(.vistaAparecio) }
  }
}
