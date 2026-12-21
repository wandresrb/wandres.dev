actor Inventario {
    private var existencias: [String: Int] = [:]

    func reservar(_ sku: String) async throws {
        guard let n = existencias[sku], n > 0 else { throw Falta.agotado }
        try await registrarEnRemoto(sku)   // aqui otro puede entrar y vaciar el stock
        existencias[sku] = n - 1           // decrementa con un valor caducado
    }
}
