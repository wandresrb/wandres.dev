enum Cebado {
    static func pedirSiProcede() async -> Bool {
        let centro = UNUserNotificationCenter.current()
        let ajustes = await centro.notificationSettings()
        guard ajustes.authorizationStatus == .notDetermined else {
            return ajustes.authorizationStatus == .authorized
        }
        return (try? await centro.requestAuthorization(
            options: [.alert, .sound, .badge, .providesAppNotificationSettings]
        )) ?? false
    }
}
