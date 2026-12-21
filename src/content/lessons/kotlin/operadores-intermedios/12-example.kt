// Version conceptual del mecanismo
fun <T> Flow<T>.take(n: Int): Flow<T> = flow {
    var restantes = n
    try {
        collect { valor ->
            emit(valor)
            if (--restantes == 0) throw AbortFlowException(this)
        }
    } catch (e: AbortFlowException) {
        // Solo se traga la suya propia: la comprueba por identidad
    }
}
