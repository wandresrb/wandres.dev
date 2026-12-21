suspend fun cargar(id: Int): Perfil = coroutineScope {
    val datos  = async { api.datos(id) }
    val avatar = async { api.avatar(id) }
    Perfil(datos.await(), avatar.await())     // si uno falla, cancela al otro
}
