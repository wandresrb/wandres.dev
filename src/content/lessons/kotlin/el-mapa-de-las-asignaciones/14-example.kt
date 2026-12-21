fun informeMejor(pedidos: List<Pedido>): String = buildString {
    val totales = HashMap<String, Long>()
    for (p in pedidos) totales[p.cliente] = (totales[p.cliente] ?: 0L) + p.total
    for ((cliente, total) in totales) append(cliente).append(": ").append(total).append('\n')
}
