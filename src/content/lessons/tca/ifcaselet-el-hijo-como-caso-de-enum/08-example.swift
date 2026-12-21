struct AsistenteView: View {
  @Bindable var store: StoreOf<Asistente>

  var body: some View {
    switch store.state {
    case .datosPersonales:
      if let store = store.scope(state: \.datosPersonales, action: \.datosPersonales) {
        DatosPersonalesView(store: store)
      }
    case .direccion:
      if let store = store.scope(state: \.direccion, action: \.direccion) {
        DireccionView(store: store)
      }
    default:
      ProgressView()
    }
  }
}
