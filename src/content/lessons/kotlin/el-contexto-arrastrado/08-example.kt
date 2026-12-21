object Contexto {
    lateinit var log: Logger      // quien garantiza la inicializacion
    val transaccion = ThreadLocal<Transaccion?>()
}

fun procesar(pedido: Pedido): Respuesta {
    Contexto.log.info("procesando")   // dependencia invisible en la firma
    return Respuesta(pedido.total)
}
