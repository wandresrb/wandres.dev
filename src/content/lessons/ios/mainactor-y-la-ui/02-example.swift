@MainActor
final class SesionViewModel {
    var usuario: Usuario?     // solo mutable desde el actor principal
    var cargando = false

    func iniciar() { cargando = true }   // método aislado
}
