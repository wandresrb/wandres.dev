// Dominio: puro, sin dependencias de framework
struct Nota: Identifiable, Equatable {
    let id: UUID
    var titulo: String
    var cuerpo: String
    var esPublicable: Bool { !titulo.isEmpty && cuerpo.count >= 10 }
}

enum NotasError: Error, Equatable {
    case sinConexion
    case noEncontrada
    case rechazadaPorElServidor(motivo: String)
}

// Dominio: el contrato que la capa de datos deberá cumplir
protocol NotasRepository: Sendable {
    func todas() async throws -> [Nota]
    func guardar(_ nota: Nota) async throws
}
