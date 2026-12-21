data class PedidoState(
    val carrito: CarritoState = CarritoState(),
    val pago: PagoState = PagoState(),
    val fase: Fase = Fase.Editando,
) {
    // Regla que cruza secciones: vive en el padre porque solo el las ve juntas
    val puedeConfirmar: Boolean get() = carrito.lineas.isNotEmpty() && pago.valido
}
