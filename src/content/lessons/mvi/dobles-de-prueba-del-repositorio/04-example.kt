class ArticuloRepoFalso(inicial: Articulo? = null) : ArticuloRepo {
    private val flujo = MutableStateFlow(inicial)
    var resultadoRefresco: Result<Unit> = Result.success(Unit)
    var retardoRefrescoMs: Long = 0

    override fun observar(id: Id): Flow<Articulo> = flujo.filterNotNull()

    override suspend fun refrescar(id: Id): Result<Unit> {
        delay(retardoRefrescoMs)
        return resultadoRefresco
    }

    // palanca del test: simula que la fuente cambia sola
    fun emitir(articulo: Articulo) { flujo.value = articulo }
}
