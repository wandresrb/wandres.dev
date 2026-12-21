@OptIn(ExperimentalContracts::class)
inline fun <T> medir(etiqueta: String, bloque: () -> T): T {
    contract { callsInPlace(bloque, InvocationKind.EXACTLY_ONCE) }
    val inicio = System.nanoTime()
    try {
        return bloque()
    } finally {
        println(etiqueta + " " + (System.nanoTime() - inicio))
    }
}

fun cargar(): Datos {
    val d: Datos                       // sin inicializar
    medir("carga") { d = leerDatos() } // el contrato garantiza una unica asignacion
    return d
}
