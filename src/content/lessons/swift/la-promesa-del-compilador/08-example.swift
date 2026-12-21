actor Almacen {
    private var saldo = 100

    func retirar(_ cantidad: Int) async throws {
        guard saldo >= cantidad else { throw Error.fondos }
        try await auditoria.registrar(cantidad)   // aqui se suspende
        saldo -= cantidad                         // el guard puede haber caducado
    }
}
