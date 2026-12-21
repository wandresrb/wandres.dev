func cargar(id: Int) async throws -> Perfil {
    async let datos  = api.datos(id)
    async let avatar = api.avatar(id)
    return try await Perfil(datos, avatar)    // si uno falla, cancela al otro
}
