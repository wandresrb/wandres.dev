// Parche: todo al hilo principal para que el compilador calle
@MainActor
final class Procesador {
    func procesar(_ datos: [Registro]) -> Resumen { /* calculo pesado */ }
}

// Decision: el calculo no es interfaz, y lo dice su firma
struct Procesador: Sendable {
    func procesar(_ datos: [Registro]) async -> Resumen { /* ... */ }
}

@MainActor
final class PantallaVM {
    private(set) var resumen: Resumen?
    func actualizar(_ d: [Registro]) async {
        resumen = await Procesador().procesar(d)     // solo la escritura es UI
    }
}
