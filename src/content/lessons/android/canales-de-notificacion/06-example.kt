fun canalUtilizable(contexto: Context, id: String): Boolean {
    val gestor = contexto.getSystemService(NotificationManager::class.java)
    if (!NotificationManagerCompat.from(contexto).areNotificationsEnabled()) return false
    val canal = gestor.getNotificationChannel(id) ?: return false
    return canal.importance != NotificationManager.IMPORTANCE_NONE
}
