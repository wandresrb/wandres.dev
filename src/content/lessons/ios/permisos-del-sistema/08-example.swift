import CoreLocation

func evaluar(_ gestor: CLLocationManager) -> String {
    switch gestor.authorizationStatus {
    case .authorizedAlways:    return "alcance permanente"
    case .authorizedWhenInUse:
        // precision reducida: no es un rechazo, es una concesion distinta
        return gestor.accuracyAuthorization == .fullAccuracy ? "completa" : "aproximada"
    case .denied, .restricted:  return "sin acceso"
    case .notDetermined:        return "pendiente"
    @unknown default:           return "desconocido"
    }
}
