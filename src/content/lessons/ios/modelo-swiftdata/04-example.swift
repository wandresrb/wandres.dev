@main
struct MiApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
        .modelContainer(for: Tarea.self)   // crea y comparte el almacén
    }
}
