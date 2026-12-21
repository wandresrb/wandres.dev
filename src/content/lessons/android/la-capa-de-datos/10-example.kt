sealed interface ErrorDeDatos {
    data object SinConexion : ErrorDeDatos
    data object NoEncontrado : ErrorDeDatos
    data class Rechazado(val motivo: String) : ErrorDeDatos
    data object Inesperado : ErrorDeDatos
}
