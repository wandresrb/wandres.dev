// Paquete Nucleo: sin dependencias de interfaz ni de plataforma
public struct Tarea: Identifiable, Codable, Sendable {
    public let id: UUID
    public var titulo: String
    public var vence: Date?
    public var completada: Bool

    public var estaVencida: Bool {
        guard let vence, !completada else { return false }
        return vence < .now                       // una regla, un lugar
    }
}
