// Modulo ClienteAPIInterface: minusculo y estable
public protocol ClienteAPI: Sendable {
    func perfil(id: Usuario.ID) async throws -> Perfil
}

// Modulo ClienteAPIEnvivo: cambia a menudo, nadie lo importa salvo la app
public struct ClienteAPIEnvivo: ClienteAPI {
    public init() {}
    public func perfil(id: Usuario.ID) async throws -> Perfil { /* red */ }
}
