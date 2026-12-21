@MainActor
final class EstadoNotificaciones: ObservableObject {
    @Published private(set) var puedeAlertar = false
    @Published private(set) var esProvisional = false
    @Published private(set) var suenaEnPantallaBloqueada = false

    func refrescar() async {
        let a = await UNUserNotificationCenter.current().notificationSettings()
        puedeAlertar = a.alertSetting == .enabled
        esProvisional = a.authorizationStatus == .provisional
        suenaEnPantallaBloqueada =
            a.soundSetting == .enabled && a.lockScreenSetting == .enabled
    }
}
