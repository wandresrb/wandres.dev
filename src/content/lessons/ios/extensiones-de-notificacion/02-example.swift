final class ServicioNotificacion: UNNotificationServiceExtension {
    private var entregar: ((UNNotificationContent) -> Void)?
    private var mejor: UNMutableNotificationContent?

    override func didReceive(_ peticion: UNNotificationRequest,
                             withContentHandler handler: @escaping (UNNotificationContent) -> Void) {
        entregar = handler
        mejor = peticion.content.mutableCopy() as? UNMutableNotificationContent
        guard let mejor else { return handler(peticion.content) }

        Task {
            if let texto = try? await Cripto.descifrar(peticion.content.userInfo) {
                mejor.body = texto
            }
            if let url = peticion.content.userInfo["imagen_url"] as? String,
               let adjunto = try? await Medios.descargar(url) {
                mejor.attachments = [adjunto]
            }
            handler(mejor)
        }
    }

    override func serviceExtensionTimeWillExpire() {
        entregar?(mejor ?? UNMutableNotificationContent())
    }
}
