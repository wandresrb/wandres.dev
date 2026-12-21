import OSLog

let registro = Logger(subsystem: "com.ejemplo.app", category: "arranque")
let firmante = OSSignposter(logger: registro)

@main
struct MiApp: App {
    let estado = firmante.beginInterval("lanzamiento")

    var body: some Scene {
        WindowGroup {
            PantallaInicial()
                .task {
                    await modelo.cargarDatosCriticos()
                    firmante.endInterval("lanzamiento", estado)
                }
        }
    }
}
