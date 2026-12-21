// commonMain: exhaustivo y verificado por el compilador
sealed interface PagoEfecto {
    data object Confirmado : PagoEfecto
    data class Rechazado(val motivo: String) : PagoEfecto
    data class RequiereVerificacion(val url: String) : PagoEfecto
}
