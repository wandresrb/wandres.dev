override fun onMessageReceived(mensaje: RemoteMessage) {
    val datos = mensaje.data
    if (!NotificationManagerCompat.from(this).areNotificationsEnabled()) return

    when (datos["tipo"]) {
        "mensaje_directo" -> {
            almacenarLocalmente(datos)                 // primero la verdad duradera
            if (conversacionAbierta(datos["conversacion"])) return
            mostrarComoConversacion(datos)
        }
        "sincronizar" -> encolarTrabajoDeSincronizacion()
        else -> Log.w("push", "tipo desconocido")
    }
}
