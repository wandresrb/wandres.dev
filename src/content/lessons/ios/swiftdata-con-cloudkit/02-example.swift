@main
struct MiApp: App {
    var body: some Scene {
        WindowGroup { ContentView() }
            .modelContainer(for: [Proyecto.self, Tarea.self])
    }
}

// Control explicito: util cuando hay varios almacenes o pruebas sin red
let config = ModelConfiguration(
    "Principal",
    schema: Schema([Proyecto.self, Tarea.self]),
    isStoredInMemoryOnly: false,
    cloudKitDatabase: .private("iCloud.com.tuequipo.MiApp")
)
let contenedor = try ModelContainer(for: Schema([Proyecto.self, Tarea.self]), configurations: config)
