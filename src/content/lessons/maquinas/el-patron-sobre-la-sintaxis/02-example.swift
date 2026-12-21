enum Encargo {
    case aEspera
    case enCurso(desde: Date, reintentos: Int)
    case cerrada(resultado: Resultado)
}

func siguiente(_ e: Encargo, _ ev: EventoEncargo) -> Encargo {
    switch (e, ev) {
    case (.aEspera, .arrancar): return .enCurso(desde: .now, reintentos: 0)
    case let (.enCurso, .terminar(r)): return .cerrada(resultado: r)
    default: return e
    }
}
