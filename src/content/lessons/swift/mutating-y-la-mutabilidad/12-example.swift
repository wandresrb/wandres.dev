enum Semaforo {
    case rojo, ambar, verde
    mutating func avanzar() {
        switch self {
        case .rojo:  self = .verde
        case .verde: self = .ambar
        case .ambar: self = .rojo
        }
    }
}
