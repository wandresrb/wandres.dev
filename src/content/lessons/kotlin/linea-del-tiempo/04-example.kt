suspend fun cargarPerfil(id: Long): Perfil {
    val datos = api.pedirDatos(id)      // se suspende, no bloquea el hilo
    val avatar = api.pedirAvatar(id)
    return Perfil(datos, avatar)
}
