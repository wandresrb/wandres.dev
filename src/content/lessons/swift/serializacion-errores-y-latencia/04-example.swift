distributed func delegarEn(_ operario: Operario, el pedido: Pedido) async throws {
    // `operario` llego como identidad y aqui ya es una referencia viva
    try await operario.atender(pedido)
}
