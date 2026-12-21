suspend fun cargarTodos(ids: List<Id>): List<Perfil> = coroutineScope {
    ids.map { id -> async { api.perfil(id) } }.awaitAll()
}
