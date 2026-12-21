sealed interface Resultado<out T, out E> {
    data class Exito<out T>(val valor: T) : Resultado<T, Nothing>
    data class Fallo<out E>(val error: E) : Resultado<Nothing, E>
}

sealed interface FalloDeDatos {
    data object SinConexion : FalloDeDatos
    data object SesionCaducada : FalloDeDatos
    data object NoEncontrado : FalloDeDatos
    data class Servidor(val codigo: Int) : FalloDeDatos
    data class Validacion(val campo: String, val motivo: String) : FalloDeDatos
}
