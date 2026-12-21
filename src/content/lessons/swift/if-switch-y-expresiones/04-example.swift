enum Semaforo { case rojo, ambar, verde }

func accion(_ luz: Semaforo) {
    switch luz {
    case .rojo:  print("detente")
    case .ambar: print("prepara")
    case .verde: print("avanza")
    }
}
