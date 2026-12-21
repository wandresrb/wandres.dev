public interface Repositorio {
    public fun buscar(clave: String): Usuario?
}

public class RepositorioEnMemoria : Repositorio {
    // El override no necesita visibilidad ni tipo: los hereda del supertipo
    override fun buscar(clave: String): Usuario? = datos[normalizar(clave)]

    // Los miembros que no salen del modulo se marcan una vez y descansan
    private val datos: MutableMap<String, Usuario> = mutableMapOf()

    private fun normalizar(clave: String): String {
        val recortada = clave.trim()          // local: el modo no la toca
        return recortada.lowercase()
    }
}
