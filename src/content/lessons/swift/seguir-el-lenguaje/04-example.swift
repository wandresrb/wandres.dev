// Una resena util suele contener algo asi: codigo real que
// expone un caso que la propuesta no menciona.
struct Almacen: Sendable {
    private let cache: Cache
    // Con la regla propuesta este inicializador deja de compilar
    // en un caso que el documento no discute; adjunto el error.
}
