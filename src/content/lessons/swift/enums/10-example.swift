enum Semaforo {
    case rojo, amarillo, verde

    var siguiente: Semaforo {
        switch self {
        case .rojo: .verde
        case .verde: .amarillo
        case .amarillo: .rojo
        }
    }
}
print(Semaforo.rojo.siguiente)   // verde
