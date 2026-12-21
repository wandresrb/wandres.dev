// En la app, una unica puerta para el modo de pruebas.
@main struct MiApp: App {
    init() {
        if ProcessInfo.processInfo.arguments.contains("-sinAnimaciones") {
            UIView.setAnimationsEnabled(false)
        }
    }
}
