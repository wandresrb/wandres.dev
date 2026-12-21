struct FormularioView: View {
  @Perception.Bindable var store: StoreOf<Formulario>

  var body: some View {
    WithPerceptionTracking {
      Form {
        TextField("Nombre", text: $store.nombre)
        Toggle("Avisos", isOn: $store.avisos)
      }
    }
  }
}
