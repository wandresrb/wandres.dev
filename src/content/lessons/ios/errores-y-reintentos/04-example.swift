func clasificar(_ error: Error) -> ErrorRed {
    guard let url = error as? URLError else { return .respuestaInvalida(motivo: "\(error)") }
    switch url.code {
    case .notConnectedToInternet, .networkConnectionLost, .dataNotAllowed:
        return .sinConexion(url)
    case .timedOut:
        return .tiempoAgotado
    default:
        return .respuestaInvalida(motivo: url.localizedDescription)
    }
}
