private class SynchronizedLazyImpl<out T>(
    initializer: () -> T,
    lock: Any? = null,
) : Lazy<T> {
    private var initializer: (() -> T)? = initializer
    @Volatile private var _value: Any? = UNINITIALIZED_VALUE
    private val lock: Any = lock ?: this

    override val value: T
        get() {
            val v1 = _value                                   // lectura volatil
            if (v1 !== UNINITIALIZED_VALUE) return v1 as T    // camino rapido
            return synchronized(lock) {
                val v2 = _value
                if (v2 !== UNINITIALIZED_VALUE) v2 as T
                else {
                    val nuevo = initializer!!()               // aqui puede lanzar
                    _value = nuevo
                    initializer = null                        // libera la lambda
                    nuevo
                }
            }
        }

    override fun isInitialized(): Boolean = _value !== UNINITIALIZED_VALUE
}
