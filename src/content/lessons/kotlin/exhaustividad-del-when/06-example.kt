sealed interface Pago {
    data class Tarjeta(val ultimos4: String) : Pago
    data class Transferencia(val iban: String) : Pago
    data object Efectivo : Pago
    data class Cripto(val red: String, val direccion: String) : Pago  // nuevo
}
