class Registro {
    private val porTipo = mutableMapOf<KClass<*>, (Any) -> String>()

    fun <T : Any> registrar(k: KClass<T>, f: (T) -> String) {
        @Suppress("UNCHECKED_CAST")
        porTipo[k] = f as (Any) -> String
    }

    fun formatear(v: Any): String =
        porTipo[v::class]?.invoke(v) ?: error("sin formateador para " + v::class.simpleName)
}

val r = Registro().apply {
    registrar(Pedido::class) { "pedido " + it.id }
    registrar(Cliente::class) { "cliente " + it.alias }
}
