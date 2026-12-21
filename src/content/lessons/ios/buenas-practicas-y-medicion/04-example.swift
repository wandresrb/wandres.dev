func userNotificationCenter(_ centro: UNUserNotificationCenter,
                            openSettingsFor notificacion: UNNotification?) {
    rutas.presentar(.preferenciasDeAvisos(
        destacando: notificacion?.request.content.categoryIdentifier
    ))
}
