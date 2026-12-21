extension Pedido: CustomTestStringConvertible {
    var testDescription: String { "Pedido \(id) con \(lineas.count) líneas" }
}
