sealed interface Motivo {
    data object SinConexion : Motivo
    data object CuponCaducado : Motivo
    data class Servidor(val codigo: Int) : Motivo
    data object Desconocido : Motivo
}
