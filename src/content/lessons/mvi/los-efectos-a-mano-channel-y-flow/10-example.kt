private fun pagar() = viewModelScope.launch {
    val pedido = repo.confirmar(actual.lineas)
    reducir { it.copy(pedido = pedido) }            // primero el estado
    _efectos.send(CarritoEfecto.IrAlPago(pedido.id)) // despues el efecto
}
