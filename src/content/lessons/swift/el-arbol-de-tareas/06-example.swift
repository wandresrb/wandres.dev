func sincronizar() async throws {
    async let cuentas = sincronizarCuentas()   // esta a su vez crea hijas
    async let ficheros = sincronizarFicheros() // y esta tambien
    _ = try await (cuentas, ficheros)
}
