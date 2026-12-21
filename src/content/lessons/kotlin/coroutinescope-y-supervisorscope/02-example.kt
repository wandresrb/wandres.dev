suspend fun informe(id: Id): Informe = coroutineScope {
    val ventas = async { repo.ventas(id) }
    val costes = async { repo.costes(id) }
    Informe(ventas.await(), costes.await())
}
