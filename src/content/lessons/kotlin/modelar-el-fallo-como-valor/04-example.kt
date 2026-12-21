sealed interface Salida<out T, out E> {
    data class Exito<T>(val valor: T) : Salida<T, Nothing>
    data class Fallo<E>(val error: E) : Salida<Nothing, E>
}

sealed interface ErrorRetirada {
    data class SaldoInsuficiente(val disponible: Dinero) : ErrorRetirada
    data object CuentaBloqueada : ErrorRetirada
}
