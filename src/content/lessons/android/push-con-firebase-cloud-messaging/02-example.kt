class MensajeriaApp : FirebaseMessagingService() {

    override fun onNewToken(token: String) {
        // Se invoca en rotacion y en primera obtencion, no en cada arranque
        registrarEnServidor(token, usuarioActual())
    }

    override fun onMessageReceived(mensaje: RemoteMessage) {
        // Ver la seccion de cargas utiles
    }
}
