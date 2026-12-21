val unico = Dispatchers.Default.limitedParallelism(1)

// Interbloqueo garantizado: el hilo unico esta bloqueado esperandose a si mismo
suspend fun trampa() = withContext(unico) {
    runBlocking { withContext(unico) { println("nunca llega") } }
}
