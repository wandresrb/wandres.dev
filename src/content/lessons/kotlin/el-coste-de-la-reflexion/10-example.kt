class Invocador(k: KClass<*>, nombre: String) {
    // Resuelto una sola vez en la construccion
    private val m = k.memberFunctions.first { it.name == nombre }
        .also { it.isAccessible = true }

    fun invocar(receptor: Any): Any? = m.call(receptor)
}
