val gastoPorCliente = pedidos
    .groupingBy { it.cliente }
    .fold(0L) { acc, pedido -> acc + pedido.importe }   // sin listas de grupo
