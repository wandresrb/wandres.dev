// Observar el historial de eventos del espejo y exponer un estado honesto en la interfaz
NotificationCenter.default.addObserver(
    forName: NSPersistentCloudKitContainer.eventChangedNotification,
    object: nil, queue: .main
) { nota in
    let clave = NSPersistentCloudKitContainer.eventNotificationUserInfoKey
    guard let evento = nota.userInfo?[clave] as? NSPersistentCloudKitContainer.Event else { return }
    if evento.endDate != nil, let error = evento.error {
        registrar("Fallo de tipo \(evento.type): \(error.localizedDescription)")
    }
}
