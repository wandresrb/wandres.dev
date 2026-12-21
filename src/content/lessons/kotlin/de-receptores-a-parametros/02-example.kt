// Diseno antiguo, retirado. Solo tipos, sin nombres.
context(Logger, Transaccion)
fun Pedido.confirmar(): Confirmacion {
    info("confirmando $id")     // miembro de Logger, sin cualificar
    registrar(this)             // miembro de Transaccion, sin cualificar
    return Confirmacion(id)
}
