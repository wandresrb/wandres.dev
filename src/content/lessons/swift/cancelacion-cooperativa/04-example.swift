func sumar(_ datos: [Bloque]) async throws -> Total {
    var total = Total.cero
    for (i, b) in datos.enumerated() {
        if i.isMultiple(of: 64) { try Task.checkCancellation() }   // trocear
        total += procesar(b)
    }
    return total
}
