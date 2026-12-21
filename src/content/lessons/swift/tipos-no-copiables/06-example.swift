enum Recurso: ~Copyable {
    case abierto(Descriptor)
    case cerrado
}

func describir(_ r: borrowing Recurso) -> String {
    switch r {                    // inspeccion prestada: r sobrevive
    case .abierto: return "abierto"
    case .cerrado: return "cerrado"
    }
}
