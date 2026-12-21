// Funciona en Native: se resuelve en compilacion.
inline fun <reified T : Any> nombre(): String = T::class.simpleName ?: "anonimo"

@Serializable
data class Perfil(val id: String, val edad: Int)     // el plugin genera el serializador

fun decodificar(json: String): Perfil = Json.decodeFromString(json)

// No existe en Native: requeriria metadatos completos en ejecucion.
// val instancia = Class.forName(nombre).getDeclaredConstructor().newInstance()
// val miembros = tipo.members.map { it.name }
