struct RepositorioUsuarios: Sendable {
    var obtener: @Sendable (UUID) async throws -> Usuario
    var guardar: @Sendable (Usuario) async throws -> Void
}

extension RepositorioUsuarios {
    static let real = Self(obtener: { try await api.usuario($0) },
                           guardar: { try await api.subir($0) })

    static func falso(_ u: Usuario) -> Self {
        Self(obtener: { _ in u }, guardar: { _ in })
    }
}
