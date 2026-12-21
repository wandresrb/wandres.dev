val tarifa = if (esSocio) {
    val base = calcularBase()
    base * 0.8            // este es el valor del bloque
} else {
    calcularBase()
}
