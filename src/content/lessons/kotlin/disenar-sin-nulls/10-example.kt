sealed interface Carga<out T> {
    data class Exito<T>(val valor: T) : Carga<T>
    data object NoEncontrado : Carga<Nothing>
    data object SinPermiso : Carga<Nothing>
    data class ErrorDeRed(val causa: Throwable) : Carga<Nothing>
}
