struct FormularioView: View {
  @Bindable var store: StoreOf<Formulario>

  var body: some View {
    Form {
      // Parece un binding normal, pero cada cambio ENVIA una accion al store.
      TextField("Nombre", text: $store.nombre)
      Toggle("Recordarme", isOn: $store.recordar)
    }
  }
}
