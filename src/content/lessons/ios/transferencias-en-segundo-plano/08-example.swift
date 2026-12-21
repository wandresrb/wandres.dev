final class DelegadoApp: NSObject, UIApplicationDelegate {
    func application(_ app: UIApplication,
                     handleEventsForBackgroundURLSession identificador: String,
                     completionHandler: @escaping () -> Void) {
        _ = ServicioTransferencias.compartido.sesion(con: identificador)  // recrear y reconectar
        CoordinadorTransferencias.compartido.alTerminarEventos = completionHandler
    }
}

@main
struct MiApp: App {
    @UIApplicationDelegateAdaptor(DelegadoApp.self) var delegado
    var body: some Scene { WindowGroup { RaizView() } }
}
