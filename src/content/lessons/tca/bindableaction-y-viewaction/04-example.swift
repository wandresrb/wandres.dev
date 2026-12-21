struct AjustesView: View {
  @Bindable var store: StoreOf<Ajustes>
  var body: some View {
    Form {
      TextField("Nombre", text: $store.nombre)
      Toggle("Notificaciones", isOn: $store.notificaciones)
      Slider(value: $store.volumen)
    }
  }
}
