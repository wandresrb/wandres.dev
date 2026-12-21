struct Pedido {                 // interno: conformidad inferida sin escribir nada
    let id: Int
    var lineas: [String]
}

public struct Envio: Sendable { // publico: hay que declararla a mano
    public let destino: String
}

// La biblioteca estandar la propaga por conformidad condicional
extension Array: Sendable where Element: Sendable { }
