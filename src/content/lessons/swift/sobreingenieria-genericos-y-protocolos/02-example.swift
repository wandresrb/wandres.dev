protocol RepositorioUsuarios {
    func obtener(id: UUID) async throws -> Usuario
    func guardar(_ u: Usuario) async throws
}

final class RepositorioUsuariosAPI: RepositorioUsuarios { /* unica conformidad */ }
