@OptIn(ExperimentalContracts::class)
inline fun <T> reintentar(veces: Int, bloque: () -> T): T {
    contract { callsInPlace(bloque, InvocationKind.AT_LEAST_ONCE) }
    var ultimo: Throwable? = null
    repeat(veces) {
        try { return bloque() } catch (e: Throwable) { ultimo = e }
    }
    throw ultimo ?: IllegalStateException("sin intentos")
}
