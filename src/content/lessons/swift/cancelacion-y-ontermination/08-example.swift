mutating func next() async throws -> Elemento? {
    try Task.checkCancellation()       // lanza si la tarea esta cancelada
    guard let crudo = await fuente.siguiente() else { return nil }
    return procesar(crudo)
}
