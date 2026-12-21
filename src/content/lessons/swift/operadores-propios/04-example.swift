struct Dinero: Comparable, AdditiveArithmetic {
    var centimos: Int
    static let zero = Dinero(centimos: 0)

    static func < (a: Dinero, b: Dinero) -> Bool { a.centimos < b.centimos }
    static func + (a: Dinero, b: Dinero) -> Dinero { Dinero(centimos: a.centimos + b.centimos) }
    static func - (a: Dinero, b: Dinero) -> Dinero { Dinero(centimos: a.centimos - b.centimos) }
}
// == , != , > , <= , >= , += y -= vienen incluidos
