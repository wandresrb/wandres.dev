sealed interface Pago {
    data class Tarjeta(val ultimos4: String) : Pago
    data class Transferencia(val iban: String) : Pago
    data object Efectivo : Pago
}

fun descripcion(p: Pago): String = when (p) {
    is Pago.Tarjeta -> "tarjeta acabada en " + p.ultimos4
    is Pago.Transferencia -> "transferencia a " + p.iban
    Pago.Efectivo -> "efectivo"
}
