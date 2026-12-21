// Version 1, desplegada en cien clientes
distributed func reservar(_ id: UUID) throws -> Recibo

// Version 2: parece un anadido inocente y rompe a todos los clientes viejos
distributed func reservar(_ id: UUID, plazas: Int) throws -> Recibo

// La unica evolucion segura: un tipo de peticion que crece por dentro
struct Reserva: Codable, Sendable {
    let id: UUID
    var plazas: Int? = nil        // campo nuevo, siempre opcional
}
distributed func reservar(_ peticion: Reserva) throws -> Recibo
