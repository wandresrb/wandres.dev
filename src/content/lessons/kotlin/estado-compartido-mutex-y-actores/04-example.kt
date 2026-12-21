class Contador {
    private val mutex = Mutex()
    private var valor = 0

    suspend fun incrementar() = mutex.withLock { valor++ }

    suspend fun aplicar(id: String) = mutex.withLock {
        val dato = repositorio.leer(id)   // suspender aquí sí es legal
        valor += dato.peso
    }
}
