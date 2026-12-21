val intencion = PendingIntent.getActivity(
    contexto, 0,
    Intent(contexto, DetalleActivity::class.java)
        .putExtra("pedidoId", id)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
    PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
)

NotificationManagerCompat.from(contexto).notify(
    id,
    NotificationCompat.Builder(contexto, CANAL_PEDIDOS)
        .setSmallIcon(R.drawable.ic_pedido)
        .setContentTitle("Tu pedido va en camino")
        .setContentIntent(intencion)
        .setAutoCancel(true)
        .build(),
)
