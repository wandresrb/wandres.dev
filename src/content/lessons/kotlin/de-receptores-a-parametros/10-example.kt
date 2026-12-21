// Diseno estable. Nombres obligatorios y ningun receptor implicito.
context(log: Logger, tx: Transaccion)
fun Pedido.confirmar(): Confirmacion {
    log.info("confirmando $id")   // procedencia visible sin editor
    tx.registrar(this)            // this es inequivocamente el Pedido
    return Confirmacion(id)
}
