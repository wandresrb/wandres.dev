@Test fun publicaLaNotificacionEnElCanalCorrecto() {
    val gestor = contexto.getSystemService(NotificationManager::class.java)
    servicio.avisarDeSincronizacionCompleta()

    val activa = gestor.activeNotifications.single { it.id == ID_SINCRONIZACION }
    assertThat(activa.notification.channelId).isEqualTo("sincronizacion")
    assertThat(activa.notification.extras.getString(Notification.EXTRA_TITLE))
        .isEqualTo("Sincronizacion completada")
}
