interface Formateador<T : Any> {
    val tipo: KClass<T>
    fun formatear(v: T): String
}

class RegistroDeclarado(colaboradores: List<Formateador<*>>) {
    private val porTipo = colaboradores.associateBy { it.tipo }

    @Suppress("UNCHECKED_CAST")
    fun formatear(v: Any): String =
        (porTipo[v::class] as Formateador<Any>?)?.formatear(v)
            ?: error("sin formateador para " + v::class.simpleName)
}
