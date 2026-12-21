context(log: Logger)
fun raiz(pedidos: List<Pedido>) {
    val detallado: Logger = ConDetalle(log)

    procesar(pedidos.first())          // usa el contexto externo: log

    with(detallado) {
        procesar(pedidos.last())       // usa el mas interno: detallado
    }
}
