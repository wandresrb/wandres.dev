// Un modulo de dominio que compila en macOS, Linux, Windows y WebAssembly
// sin una sola directiva de compilacion condicional.
struct Pedido: Codable, Sendable, Hashable {
    var id: UUID          // este si viene de Foundation
    var lineas: [Linea]
    var total: Decimal
}

func validar(_ pedido: Pedido) -> [Incidencia] { /* solo stdlib */ }
