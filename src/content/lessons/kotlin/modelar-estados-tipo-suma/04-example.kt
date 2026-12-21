sealed interface PantallaState {
    data object Cargando : PantallaState
    data object Vacio : PantallaState
    data class Contenido(val datos: List<Articulo>) : PantallaState
    data class Fallo(val causa: Throwable, val reintentable: Boolean) : PantallaState
}
