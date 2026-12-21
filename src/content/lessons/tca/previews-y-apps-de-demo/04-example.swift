private enum Demo {
  static let store = Store(initialState: Perfil.State()) { Perfil() }
}

#Preview("Interactiva") {
  PerfilView(store: Demo.store)
}
