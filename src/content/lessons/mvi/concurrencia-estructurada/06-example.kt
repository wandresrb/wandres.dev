// Ambito local: agrupa, paraleliza y no sobrevive al bloque
suspend fun resumen(id: String): Resumen = coroutineScope {
    val perfil = async { repo.perfil(id) }
    val stats  = async { repo.estadisticas(id) }
    Resumen(perfil.await(), stats.await())
}

// Ambito duradero: pertenece a un objeto y alguien debe cancelarlo
class Sincronizador : Closeable {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    fun arrancar() { scope.launch { bucleDeSincronizacion() } }
    override fun close() { scope.cancel() }   // sin esto, la rama nunca muere
}
