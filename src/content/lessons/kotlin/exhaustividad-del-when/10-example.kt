// mejor esto, que sigue siendo exhaustivo y sigue avisando
val requiereBanco = when (p) {
    is Pago.Transferencia -> true
    is Pago.Tarjeta, Pago.Efectivo, is Pago.Cripto -> false
}
