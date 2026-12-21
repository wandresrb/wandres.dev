// Migracion consciente: solo cuando el canal antiguo es indefendible
private fun migrarCanalRuidoso(gestor: NotificationManager) {
    val antiguo = gestor.getNotificationChannel("general")
    if (antiguo != null && antiguo.importance == NotificationManager.IMPORTANCE_HIGH) {
        gestor.deleteNotificationChannel("general")
        gestor.createNotificationChannel(
            NotificationChannel(
                "general_v2",
                "Avisos de la aplicacion",
                NotificationManager.IMPORTANCE_DEFAULT,
            )
        )
    }
}
