class RegistroDeEventos {
    private val confinado = Dispatchers.Default.limitedParallelism(1)
    private var contador = 0                      // sin volatile, sin cerrojo

    suspend fun anotar() = withContext(confinado) { contador++ }
    suspend fun total(): Int = withContext(confinado) { contador }
}
