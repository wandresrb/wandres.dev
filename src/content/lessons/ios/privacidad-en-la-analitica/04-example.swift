import AppTrackingTransparency

// Seguimiento y analitica propia son permisos distintos y se piden distinto
func solicitarSeguimientoSiProcede() async -> Bool {
    guard ATTrackingManager.trackingAuthorizationStatus == .notDetermined else {
        return ATTrackingManager.trackingAuthorizationStatus == .authorized
    }
    let estado = await ATTrackingManager.requestTrackingAuthorization()
    return estado == .authorized
}
