fun perfilCompleto(id: String): Perfil {
    val usuario = cargarUsuario(id)          // 1
    val avatar = cargarAvatar(usuario.foto)  // 2, sabe volver aqui
    return Perfil(usuario, avatar)           // 3
}
