class Pedido(
    val creadoEn: Instant,
    val enviadoEn: Instant?,
    val entregadoEn: Instant?,
    val canceladoEn: Instant?,
    val motivoCancelacion: String?,
)
