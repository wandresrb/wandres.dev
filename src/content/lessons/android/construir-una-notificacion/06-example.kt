val entrada = RemoteInput.Builder("clave_respuesta")
    .setLabel("Responder a Ana")
    .build()

val accionResponder = NotificationCompat.Action.Builder(
    R.drawable.ic_responder,
    "Responder",
    intencionDeRespuesta,
).addRemoteInput(entrada)
    .setSemanticAction(NotificationCompat.Action.SEMANTIC_ACTION_REPLY)
    .setAllowGeneratedReplies(true)
    .build()
