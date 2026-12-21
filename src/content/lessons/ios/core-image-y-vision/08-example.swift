@concurrent
nonisolated func analizar(_ cg: CGImage) async throws -> [String] {
    try Task.checkCancellation()          // antes de empezar lo caro
    return try textos(en: cg)
}
