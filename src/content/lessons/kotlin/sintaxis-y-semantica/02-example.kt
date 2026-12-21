interface Logger {
    fun info(mensaje: String)
    fun error(mensaje: String, causa: Throwable? = null)
}

context(log: Logger)
fun procesar(pedido: Pedido): Respuesta {
    log.info("procesando ${pedido.id}")     // hay que nombrarlo
    return Respuesta(pedido.total)
}
