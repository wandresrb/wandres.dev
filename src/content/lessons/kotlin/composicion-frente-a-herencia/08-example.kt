open class RepositorioBase {
    open fun leer(id: String): String? = consultarBaseDeDatos(id)
    open fun leerVarios(ids: List<String>) = ids.mapNotNull { leer(it) }
    protected open fun consultarBaseDeDatos(id: String): String? = TODO()
}

class RepositorioConCache : RepositorioBase() {
    private val cache = mutableMapOf<String, String?>()
    override fun leer(id: String): String? =
        cache.getOrPut(id) { super.leer(id) }
    // Funciona solo mientras leerVarios siga llamando a leer.
}
