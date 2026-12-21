// Paquete Modelo, compartido por la app y por el servidor
public struct Reserva: Codable, Sendable, Equatable {
    public let id: UUID
    public let inicio: Date
    public let plazas: Int

    public enum Fallo: Error, Codable, Sendable {
        case sinPlazas(disponibles: Int)
        case fueraDePlazo
    }

    public func validar(aforo: Int) -> Fallo? {
        guard plazas <= aforo else { return .sinPlazas(disponibles: aforo) }
        return inicio > .now ? nil : .fueraDePlazo
    }
}
