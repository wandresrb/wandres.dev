func informe(de ids: [ID]) async throws -> Informe {
    async let cabecera = api.cabecera()                  // pieza unica
    async let detalles = withThrowingTaskGroup(          // coleccion
        of: Detalle.self
    ) { grupo in
        for id in ids { grupo.addTask { try await api.detalle(id) } }
        return try await grupo.reduce(into: []) { $0.append($1) }
    }
    return try await Informe(cabecera: cabecera, detalles: detalles)
}
