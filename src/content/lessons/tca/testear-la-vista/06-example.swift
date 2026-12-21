@main
struct MiApp: App {
  init() {
    if ProcessInfo.processInfo.environment["PRUEBA_DE_UI"] != nil {
      prepareDependencies {
        $0.api = .fixture
        $0.continuousClock = ImmediateClock()
      }
    }
  }
  var body: some Scene { WindowGroup { AppView(store: .principal) } }
}
