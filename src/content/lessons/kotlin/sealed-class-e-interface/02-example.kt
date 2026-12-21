sealed class Pago {
    object Efectivo : Pago()
    data class Tarjeta(val ultimos4: String) : Pago()
    data class Transferencia(val iban: String, val concepto: String?) : Pago()
}
