val abrirPedido = Intent(contexto, DetallePedidoActivity::class.java)
    .putExtra("pedido", idPedido)

val intencionDeApertura = PendingIntent.getActivity(
    contexto,
    idPedido.hashCode(),                       // codigo de peticion distintivo
    abrirPedido,
    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
)
