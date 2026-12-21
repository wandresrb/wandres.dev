suspend fun consultarTodos(ids: List<Id>): List<Result<Dato>> = coroutineScope {
    ids.map { id ->
        async { runCatching { repo.consultar(id) } }
    }.awaitAll()
}
