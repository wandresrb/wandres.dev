suspend fun perfilCompleto(id: String): Perfil {
    val usuario = cargarUsuario(id)
    val avatar = cargarAvatar(usuario.foto)
    return Perfil(usuario, avatar)
}
