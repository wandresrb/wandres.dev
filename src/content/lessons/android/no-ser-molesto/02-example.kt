private const val GRUPO_MENSAJES = "com.ejemplo.GRUPO_MENSAJES"

fun publicarMensaje(contexto: Context, id: Int, autor: String, texto: String) {
    val individual = NotificationCompat.Builder(contexto, "mensajes_directos")
        .setSmallIcon(R.drawable.ic_chat)
        .setContentTitle(autor)
        .setContentText(texto)
        .setGroup(GRUPO_MENSAJES)
        .setAutoCancel(true)
        .build()

    val resumen = NotificationCompat.Builder(contexto, "mensajes_directos")
        .setSmallIcon(R.drawable.ic_chat)
        .setStyle(
            NotificationCompat.InboxStyle()
                .setSummaryText("Mensajes nuevos")
                .addLine(autor + ": " + texto)
        )
        .setGroup(GRUPO_MENSAJES)
        .setGroupSummary(true)
        .setGroupAlertBehavior(NotificationCompat.GROUP_ALERT_SUMMARY)
        .build()

    with(NotificationManagerCompat.from(contexto)) {
        notify(id, individual)
        notify(ID_RESUMEN_MENSAJES, resumen)
    }
}
