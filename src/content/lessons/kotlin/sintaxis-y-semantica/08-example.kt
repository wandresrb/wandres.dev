fun main() {
    val log: Logger = ConsolaLogger()

    // procesar(pedido)          // error de compilacion: no hay contexto

    with(log) {
        procesar(pedido)          // el receptor de with sirve de argumento de contexto
    }
}

context(log: Logger)
fun flujoCompleto(pedidos: List<Pedido>) =
    pedidos.map { procesar(it) }  // el contexto propio sirve al llamar hacia abajo
