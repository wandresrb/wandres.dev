enum Peticion: ~Copyable {
    case preparada(String)
    case enviada(Int)

    consuming func enviar() -> Peticion {
        switch consume self {
        case .preparada: return .enviada(200)
        case .enviada(let c): return .enviada(c)
        }
    }
}
