val pedido = construirPedido(carrito)
    .also { log.debug("pedido construido: {}", it.id) }
    .also { require(it.lineas.isNotEmpty()) { "pedido vacio" } }
    .let { aplicarDescuentos(it) }

fun guardar(u: Usuario): Usuario =
    repositorio.insertar(u).also { metricas.incrementar("usuarios.creados") }
