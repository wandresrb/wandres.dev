// Paso 2: el compilador empieza a rechazar lo que el dominio no admite.
sealed interface Contenido {
    data object Cargando : Contenido
    data object Vacio : Contenido
    data class Exito(val items: List<Item>) : Contenido
    data class Error(val mensaje: String) : Contenido
}
