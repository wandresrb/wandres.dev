context(log: Logger)
fun formatear(p: Pedido): String = "${p.id}: ${p.total}"

context(log: Logger)
fun preparar(pedidos: List<Pedido>): List<String> {
    val f: (Pedido) -> String = ::formatear    // captura log aqui
    return pedidos.map(f)                      // se invoca sin contexto visible
}
