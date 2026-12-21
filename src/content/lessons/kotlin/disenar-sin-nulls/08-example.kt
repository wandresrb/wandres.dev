sealed interface EstadoPedido {
    data object Creado : EstadoPedido
    data class Enviado(val en: Instant) : EstadoPedido
    data class Entregado(val enviadoEn: Instant, val en: Instant) : EstadoPedido
    data class Cancelado(val en: Instant, val motivo: MotivoCancelacion) : EstadoPedido
}

class Pedido(val creadoEn: Instant, val estado: EstadoPedido)

fun descripcion(p: Pedido): String = when (val e = p.estado) {
    EstadoPedido.Creado -> "pendiente de envio"
    is EstadoPedido.Enviado -> "en transito desde " + e.en
    is EstadoPedido.Entregado -> "entregado el " + e.en
    is EstadoPedido.Cancelado -> "cancelado por " + e.motivo
}
