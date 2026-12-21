suspend fun latenciaDeCola(despacho: CoroutineDispatcher): Long = coroutineScope {
    val inicio = System.nanoTime()
    withContext(despacho) { /* no hace nada a proposito */ }
    (System.nanoTime() - inicio) / 1_000
}
