@main
struct TiendaApp: App {
  let store: StoreOf<Tienda>

  init() {
    let camino = URL.enlaceDeLanzamiento.map(Tienda.State.camino(desde:)) ?? StackState()
    self.store = Store(initialState: Tienda.State(camino: camino)) {
      Tienda()
    }
  }

  var body: some Scene {
    WindowGroup {
      TiendaView(store: store)
        .onOpenURL { url in store.send(.enlaceRecibido(url)) }
    }
  }
}
