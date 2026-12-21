inline fun <T> reintentar(veces: Int, bloque: (Int) -> T): T {
    var ultimo: Throwable? = null
    repeat(veces) { intento ->
        try { return bloque(intento) } catch (e: Throwable) { ultimo = e }
    }
    throw ultimo!!
}

inline fun <reified T : Any> Any?.comoOSiNo(): T? = this as? T
