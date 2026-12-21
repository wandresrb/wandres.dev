fun etiqueta(p: Pago?): String = when (p) {
    null -> "sin pago"
    is Pago.Tarjeta -> "tarjeta"
    is Pago.Transferencia -> "transferencia"
    Pago.Efectivo -> "efectivo"
    is Pago.Cripto -> "cripto"
}
