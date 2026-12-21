// Dentro de un modulo: esto ya funciona
struct Cupon { let codigo: String; let descuento: Decimal }

// Cruzando una frontera: lo mismo, con impuestos
public struct Cupon: Sendable {
    public let codigo: String
    public let descuento: Decimal
    public init(codigo: String, descuento: Decimal) {
        self.codigo = codigo
        self.descuento = descuento
    }
}
