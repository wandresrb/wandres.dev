// Lo que se congela: tres lineas. Lo que evoluciona: todo lo demas
inline fun <T> medirYRegistrar(etiqueta: String, bloque: () -> T): T {
    val inicio = System.nanoTime()
    try { return bloque() } finally { registrar(etiqueta, System.nanoTime() - inicio) }
}

private fun registrar(etiqueta: String, nanos: Long) { /* formato, filtros, destinos */ }
