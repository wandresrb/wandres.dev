func application(_ app: UIApplication,
                 didRegisterForRemoteNotificationsWithDeviceToken data: Data) {
    let token = data.map { String(format: "%02x", $0) }.joined()
    Task { await ServicioTokens.registrar(token,
                                          entorno: entornoActual,
                                          idioma: Locale.current.identifier) }
}

func application(_ app: UIApplication,
                 didFailToRegisterForRemoteNotificationsWithError error: Error) {
    Registro.aviso("Sin token remoto: \(error.localizedDescription)")
}
