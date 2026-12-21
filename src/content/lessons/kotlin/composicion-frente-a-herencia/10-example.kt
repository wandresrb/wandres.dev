interface Repositorio {
    fun leer(id: String): String?
    fun leerVarios(ids: List<String>): List<String>
}

class RepositorioConCache(
    private val origen: Repositorio
) : Repositorio by origen {
    private val cache = mutableMapOf<String, String?>()
    override fun leer(id: String): String? = cache.getOrPut(id) { origen.leer(id) }
    override fun leerVarios(ids: List<String>) = ids.mapNotNull { leer(it) }
}
