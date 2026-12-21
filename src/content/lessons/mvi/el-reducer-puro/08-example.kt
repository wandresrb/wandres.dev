fun reducir(estado: PedidoState, intent: PedidoIntent): PedidoState = when (intent) {
    is PedidoIntent.DelCarrito ->
        estado.copy(carrito = reducirCarrito(estado.carrito, intent.hijo))
    is PedidoIntent.DelPago ->
        estado.copy(pago = reducirPago(estado.pago, intent.hijo))
    PedidoIntent.ConfirmarPulsado ->
        estado.copy(fase = Fase.Confirmando)
}
