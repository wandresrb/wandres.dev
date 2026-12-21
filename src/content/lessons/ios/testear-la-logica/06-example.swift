struct ClienteConReintento<C: Clock> where C.Duration == Duration {
    let reloj: C                       // producción: ContinuousClock
    let base: any RepositorioTareas
    let intentos: Int

    func cargar() async throws -> [Tarea] {
        var espera = Duration.milliseconds(200)
        for intento in 1...intentos {
            do { return try await base.cargar() } catch {
                guard intento < intentos else { throw error }
                try await reloj.sleep(for: espera)   // el reloj decide, no el sistema
                espera *= 2                          // retroceso exponencial
            }
        }
        throw ErrorRed.sinConexion
    }
}
