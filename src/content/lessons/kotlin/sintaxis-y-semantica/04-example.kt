context(log: Logger, tx: Transaccion)
fun Pedido.confirmar(cupon: Cupon?): Confirmacion {
    log.info("confirmando $id")             // this es el Pedido, no el Logger
    tx.registrar(this)
    return Confirmacion(id, cupon)
}
