val intencionConPila = TaskStackBuilder.create(contexto)
    .addNextIntentWithParentStack(abrirPedido)
    .getPendingIntent(
        idPedido.hashCode(),
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
