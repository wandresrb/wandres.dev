// Todo o nada: sin costes no hay informe
suspend fun informe(id: Id) = coroutineScope {
    val ventas = async { repo.ventas(id) }
    val costes = async { repo.costes(id) }
    Informe(ventas.await(), costes.await())
}

// Independientes: que fallen las que fallen, las demas valen
suspend fun refrescarTodo(ids: List<Id>) = supervisorScope {
    ids.forEach { id ->
        launch {
            runCatching { repo.refrescar(id) }
                .onFailure { registro.aviso(id, it) }
        }
    }
}
