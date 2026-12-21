@main
struct MiApp: App {
    @State private var sesion = SesionModel()

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environment(sesion)      // inyectado para TODO el árbol
        }
    }
}
