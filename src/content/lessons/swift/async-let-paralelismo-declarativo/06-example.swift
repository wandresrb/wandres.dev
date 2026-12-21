func portada() async throws -> Datos {
    async let principal = api.principal()
    async let opcional  = api.recomendaciones()   // quiza no se use

    guard let d = try? await principal else {
        return .vacio      // al salir: se cancela y se espera a opcional
    }
    return d               // idem: opcional nunca se consumio
}
