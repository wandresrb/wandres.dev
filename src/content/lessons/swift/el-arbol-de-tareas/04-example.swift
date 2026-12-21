func cargarPerfil() async throws -> Perfil {
    async let avatar = descargarAvatar()      // hija
    async let datos  = descargarDatos()       // hija
    return try await Perfil(avatar: avatar, datos: datos)
}                                             // aqui ya no vive ninguna hija
