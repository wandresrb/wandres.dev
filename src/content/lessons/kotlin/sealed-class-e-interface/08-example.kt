sealed interface Error {
    val mensaje: String
}

sealed interface Reintentable

data class SinRed(override val mensaje: String) : Error, Reintentable
data class NoAutorizado(override val mensaje: String) : Error

enum class Validacion(override val mensaje: String) : Error {
    CAMPO_VACIO("el campo esta vacio"),
    FORMATO("formato invalido"),
}
