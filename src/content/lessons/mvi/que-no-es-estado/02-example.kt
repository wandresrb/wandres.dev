data class PagoState(
    val total: Dinero = Dinero.CERO,
    val procesando: Boolean = false,
    val tarjetaInvalida: Boolean = false,
)

sealed interface PagoEfecto {
    data class IrAlRecibo(val id: String) : PagoEfecto
    data class Avisar(val mensaje: String) : PagoEfecto
    data object VibrarError : PagoEfecto
}
