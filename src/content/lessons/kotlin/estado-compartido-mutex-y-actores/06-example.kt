private val serie = Dispatchers.Default.limitedParallelism(1)
private var estado = Estado.inicial()

suspend fun mutar(accion: Accion) = withContext(serie) {
    estado = estado.aplicar(accion)   // nunca hay dos a la vez
}
