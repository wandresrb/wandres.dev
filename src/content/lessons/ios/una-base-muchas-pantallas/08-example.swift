public protocol Avisador: Sendable {
    func avisar(_ mensaje: String) async     // el nucleo declara la necesidad
}
// iOS notifica; macOS usa el centro de notificaciones; watchOS vibra.
// Ninguna de esas decisiones vive en el nucleo.
