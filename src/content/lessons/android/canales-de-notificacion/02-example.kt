private fun crearCanales(contexto: Context) {
    val gestor = contexto.getSystemService(NotificationManager::class.java)

    val mensajes = NotificationChannel(
        "mensajes_directos",
        contexto.getString(R.string.canal_mensajes),
        NotificationManager.IMPORTANCE_HIGH,
    ).apply {
        description = contexto.getString(R.string.canal_mensajes_desc)
        enableVibration(true)
        setShowBadge(true)
    }

    val pedidos = NotificationChannel(
        "estado_pedido",
        contexto.getString(R.string.canal_pedidos),
        NotificationManager.IMPORTANCE_DEFAULT,
    )

    val promociones = NotificationChannel(
        "promociones",
        contexto.getString(R.string.canal_promociones),
        NotificationManager.IMPORTANCE_LOW,
    )

    gestor.createNotificationChannels(listOf(mensajes, pedidos, promociones))
}
