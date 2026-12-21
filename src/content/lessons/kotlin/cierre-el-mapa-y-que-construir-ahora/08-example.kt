// El antes tipico: banderas independientes que permiten estados imposibles.
class Pedido(var pagado: Boolean, var enviado: Boolean, var cancelado: Boolean)

// El despues: los estados imposibles dejan de ser representables.
sealed interface Pedido {
    data class Pendiente(val creado: Instant) : Pedido
    data class Pagado(val referencia: String) : Pedido
    data class Enviado(val seguimiento: String) : Pedido
    data class Cancelado(val motivo: String) : Pedido
}
