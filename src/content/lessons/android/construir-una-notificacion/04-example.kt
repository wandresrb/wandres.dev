val yo = Person.Builder().setName("Tu").setKey("usuario_local").build()
val ana = Person.Builder().setName("Ana").setKey("u_881").build()

val estilo = NotificationCompat.MessagingStyle(yo)
    .setConversationTitle("Equipo de diseno")
    .addMessage("Subo la propuesta esta tarde", 1738000000000L, ana)
    .addMessage("Perfecto, la reviso", 1738000090000L, yo)

val chat = NotificationCompat.Builder(contexto, "mensajes_directos")
    .setSmallIcon(R.drawable.ic_chat)
    .setStyle(estilo)
    .setShortcutId("conversacion_881")
    .build()
