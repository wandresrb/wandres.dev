extension AppRaiz.State {
  init(enlace url: URL) {
    self.init()
    guard url.scheme == "miapp" else { return }
    switch url.pathComponents.dropFirst() {
    case let partes where partes.first == "perfil":
      guard let id = partes.dropFirst().first.flatMap(UUID.init(uuidString:))
      else { return }
      self.camino.append(.perfil(Perfil.State(id: id)))
      if partes.contains("ajustes") {
        self.camino.append(.ajustes(Ajustes.State()))
      }
    default:
      return
    }
  }
}

// En el punto de entrada
WindowGroup {
  AppRaizView(store: Store(initialState: AppRaiz.State(enlace: url)) { AppRaiz() })
}
