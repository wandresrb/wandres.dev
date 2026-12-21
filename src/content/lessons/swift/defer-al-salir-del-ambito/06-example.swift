final class Cargador {
    private var estaCargando = false

    func cargar() async throws -> [Articulo] {
        estaCargando = true
        defer { estaCargando = false }   // se restaura incluso si algo lanza
        return try await servicio.pedirArticulos()
    }
}
