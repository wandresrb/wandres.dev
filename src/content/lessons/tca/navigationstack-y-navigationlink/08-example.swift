struct TiendaView: View {
  @Perception.Bindable var store: StoreOf<Tienda>

  var body: some View {
    WithPerceptionTracking {
      NavigationStack(path: $store.scope(state: \.camino, action: \.camino)) {
        // raíz
      } destination: { store in
        WithPerceptionTracking {
          switch store.case { /* ... */ }
        }
      }
    }
  }
}
