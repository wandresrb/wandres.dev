@main
struct MiApp: App {
  var body: some Scene {
    WindowGroup {
      ContadorView(
        store: Store(initialState: Contador.State()) {
          Contador()
        }
      )
    }
  }
}
