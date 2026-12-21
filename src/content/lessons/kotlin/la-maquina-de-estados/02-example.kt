suspend fun perfilCompleto(id: String): Perfil {
    log("empezando")                          // no es punto de suspension
    val usuario = cargarUsuario(id)           // punto de suspension 1
    val avatar = cargarAvatar(usuario.foto)   // punto de suspension 2
    return Perfil(usuario, avatar)
}
