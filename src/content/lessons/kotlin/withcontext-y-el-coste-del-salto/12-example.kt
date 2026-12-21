class RepositorioFicheros(
    private val despacho: CoroutineDispatcher = Dispatchers.IO,
) {
    suspend fun leer(ruta: String): String = withContext(despacho) { File(ruta).readText() }
}
