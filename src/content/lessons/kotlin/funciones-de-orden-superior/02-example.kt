inline fun <T> medirYDevolver(etiqueta: String, bloque: () -> T): T {
    val inicio = System.nanoTime()
    val resultado = bloque()
    println("$etiqueta tardo ${System.nanoTime() - inicio} ns")
    return resultado
}

inline fun <T> reintentar(veces: Int, bloque: (intento: Int) -> T): T {
    var ultimo: Throwable? = null
    repeat(veces) { i ->
        runCatching { return bloque(i) }.onFailure { ultimo = it }
    }
    throw ultimo ?: IllegalStateException("sin intentos")
}
