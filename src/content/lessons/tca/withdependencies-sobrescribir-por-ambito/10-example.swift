@main
struct MiApp: App {
  init() {
    prepareDependencies {
      $0.clienteAPI = .preproduccion
    }
  }
  // ...
}
