enum ErrorDeCarga: Error {
    case sinRed, servidorCaido

    var mensaje: LocalizedStringResource {
        switch self {
        case .sinRed:      "No hay conexión"       // se resuelve al mostrarse
        case .servidorCaido: "El servicio no responde"
        }
    }
}
