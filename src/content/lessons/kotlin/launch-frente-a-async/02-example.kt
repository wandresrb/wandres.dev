suspend fun cargarPerfil(id: Id): Perfil = coroutineScope {
    val usuario = async { api.usuario(id) }        // quiero el dato
    val ajustes = async { api.ajustes(id) }        // quiero el dato
    launch { metricas.registrar("perfil", id) }    // solo quiero el efecto

    Perfil(usuario.await(), ajustes.await())
}
