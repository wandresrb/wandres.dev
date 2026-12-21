func cargar(ids: [Int]) async throws -> [Perfil] {
    try await withThrowingTaskGroup(of: Perfil.self) { grupo in
        for id in ids { grupo.addTask { try await api.perfil(id) } }
        return try await grupo.reduce(into: []) { $0.append($1) }
    }
}
