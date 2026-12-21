@main
struct MiApp: App {
  static let store = Store(initialState: AppFeature.State()) {
    AppFeature()
  }

  var body: some Scene {
    WindowGroup {
      AppView(store: Self.store)
        .onOpenURL { url in Self.store.send(.abrioEnlace(url)) }
    }
  }
}

// En AppFeature: el enlace no navega, construye estado
case let .abrioEnlace(url):
  guard let id = Sesion.ID(url.lastPathComponent) else { return .none }
  state.ruta.append(.detalle(Detalle.State(id: id)))
  return .none
