func didReceive(_ respuesta: UNNotificationResponse) async
    -> UNNotificationContentExtensionResponseOption {
    switch respuesta.actionIdentifier {
    case "COMPLETAR":
        await Almacen.compartido.marcarCompletada(idDe(respuesta))
        etiquetaEstado.text = "Completada"
        return .doNotDismiss
    case "ABRIR":
        return .dismissAndForwardAction
    default:
        return .dismiss
    }
}
