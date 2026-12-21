func userNotificationCenter(
    _ centro: UNUserNotificationCenter,
    willPresent notificacion: UNNotification
) async -> UNNotificationPresentationOptions {
    let info = notificacion.request.content.userInfo
    guard esRelevanteEnPantallaActual(info) else { return [] }
    return [.banner, .list, .sound]
}
