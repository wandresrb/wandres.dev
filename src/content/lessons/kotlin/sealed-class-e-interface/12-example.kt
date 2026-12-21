sealed interface Resultado<out T> {
    data class Exito<T>(val valor: T) : Resultado<T>
    data class Fallo(val causa: Throwable) : Resultado<Nothing>
    data object Pendiente : Resultado<Nothing>
}

// un Fallo encaja donde se espera cualquier Resultado, sin castear
val r: Resultado<String> = Resultado.Fallo(IllegalStateException("sin red"))
