// esto NO esta protegido: son condiciones sueltas, no casos de un tipo
val texto = when {
    p is Pago.Tarjeta -> "tarjeta"
    p is Pago.Efectivo -> "efectivo"
    else -> "otro"          // obligatorio, y silencia cualquier caso nuevo
}
