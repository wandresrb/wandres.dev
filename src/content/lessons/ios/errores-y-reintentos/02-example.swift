enum ErrorRed: Error {
    case sinConexion(URLError)
    case tiempoAgotado
    case servidor(codigo: Int, reintentarTras: TimeInterval?)
    case cliente(codigo: Int, cuerpo: Data)
    case respuestaInvalida(motivo: String)
    case decodificacion(Error)

    var esTransitorio: Bool {
        switch self {
        case .sinConexion, .tiempoAgotado: return true
        case .servidor(let codigo, _): return codigo == 429 || (500...599).contains(codigo)
        case .cliente, .respuestaInvalida, .decodificacion: return false
        }
    }
}
