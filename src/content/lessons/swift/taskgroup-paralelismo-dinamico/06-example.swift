try await withThrowingTaskGroup(of: Documento.self) { grupo in
    for id in ids { grupo.addTask { try await descargar(id) } }
    var docs: [Documento] = []
    for try await d in grupo { docs.append(d) }   // el primer fallo aborta todo
    return docs
}
