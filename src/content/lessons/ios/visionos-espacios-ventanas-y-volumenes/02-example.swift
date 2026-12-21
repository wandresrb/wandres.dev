@main
struct MiApp: App {
    var body: some Scene {
        WindowGroup { Panel() }                       // plano, convive con otras apps

        WindowGroup(id: "modelo") { Modelo3D() }
            .windowStyle(.volumetric)                 // caja con dimensiones reales
            .defaultSize(width: 0.6, height: 0.4, depth: 0.6, in: .meters)

        ImmersiveSpace(id: "taller") { Taller() }      // la app se queda sola
            .immersionStyle(selection: $estilo, in: .mixed, .progressive, .full)
    }
}
