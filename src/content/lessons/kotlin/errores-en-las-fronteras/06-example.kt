// Fuera: estable, generico, con un identificador para correlacionar
data class RespuestaError(val codigo: String, val mensaje: String, val trazaId: String)

// Dentro: todo el detalle, una sola vez, con la causa completa
log.error("fallo al procesar pedido {} en {}", pedidoId, trazaId, e)
