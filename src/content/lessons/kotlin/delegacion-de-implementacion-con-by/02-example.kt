interface Repositorio {
    fun leer(id: String): String?
    fun escribir(id: String, valor: String)
    fun borrar(id: String)
}

class RepositorioConTraza(
    private val origen: Repositorio,
    private val log: (String) -> Unit
) : Repositorio by origen {

    override fun escribir(id: String, valor: String) {
        log("escribir " + id)
        origen.escribir(id, valor)
    }
}
