// Compartido: decide que debe verse, sin saber como se vera
data class CarritoEstado(
    val lineas: List<Linea> = emptyList(),
    val cargando: Boolean = false,
) {
    val total: Dinero get() = lineas.fold(Dinero.CERO) { acc, l -> acc + l.subtotal }
    val puedePagar: Boolean get() = lineas.isNotEmpty() && !cargando
}
