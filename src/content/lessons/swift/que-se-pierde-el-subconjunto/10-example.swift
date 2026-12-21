enum Estado: UInt8 { case reposo, midiendo, error }

struct Ventana<T: FixedWidthInteger>: ~Copyable {
    private var datos: (T, T, T, T)
    private var i = 0
    mutating func añadir(_ v: T) { /* rotacion sobre la tupla */ }
    var media: T { (datos.0 &+ datos.1 &+ datos.2 &+ datos.3) / 4 }
}

func siguiente(_ e: Estado, hayMuestra: Bool) -> Estado {
    switch (e, hayMuestra) {
    case (.reposo, true):    return .midiendo
    case (.midiendo, false): return .error
    default:                 return e
    }
}
