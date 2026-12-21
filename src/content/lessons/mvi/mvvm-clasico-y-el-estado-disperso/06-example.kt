// El mismo estado, modelado como tipo suma: el espacio se reduce a lo diseñado.
sealed interface Contenido {
    data object Cargando : Contenido
    data class Exito(val items: List<Item>) : Contenido
    data object Vacio : Contenido
    data class Error(val mensaje: String) : Contenido
}
