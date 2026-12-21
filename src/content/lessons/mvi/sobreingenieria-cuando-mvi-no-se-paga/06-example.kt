// La misma pantalla con la maquina explicita: cinco situaciones y ninguna imposible
sealed interface PagoState {
    data object Inactivo : PagoState
    data object Validando : PagoState
    data class Enviando(val intento: Int) : PagoState
    data class Fallo(val motivo: MotivoPago, val reintentable: Boolean) : PagoState
    data class Confirmado(val recibo: String) : PagoState
}
