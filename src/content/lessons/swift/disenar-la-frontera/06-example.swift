public enum ErrorZ: Error {
    case sinMemoria, entradaCorrupta, buferPequeno, desconocido(Int32)

    init(codigo: Int32) {
        switch codigo {
        case -1: self = .entradaCorrupta
        case -2: self = .buferPequeno
        default: self = .desconocido(codigo)
        }
    }
}
