func conReintentos<T>(_ intentos: Int,
                      aislamiento: isolated (any Actor)? = #isolation,
                      operacion: () async throws -> T) async throws -> T {
    var ultimo: Error?
    for _ in 0..<intentos {
        do { return try await operacion() }
        catch { ultimo = error }
    }
    throw ultimo!
}

@MainActor
func refrescar() async throws {
    // La utilidad corre en el actor principal, sin saltos de dominio
    try await conReintentos(3) { try await cargarPantalla() }
}
