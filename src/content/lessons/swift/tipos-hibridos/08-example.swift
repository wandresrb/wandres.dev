struct Lienzo {
    private final class Almacen {
        var pixeles: [UInt8]
        init(_ p: [UInt8]) { pixeles = p }
        func copia() -> Almacen { Almacen(pixeles) }
    }

    private var almacen: Almacen

    init(pixeles: [UInt8]) { almacen = Almacen(pixeles) }

    private mutating func asegurarUnico() {
        if !isKnownUniquelyReferenced(&almacen) {
            almacen = almacen.copia()          // alguien más lo comparte: duplicar
        }
    }

    mutating func pintar(_ i: Int, _ v: UInt8) {
        asegurarUnico()
        almacen.pixeles[i] = v
    }

    var muestra: [UInt8] { almacen.pixeles }   // lectura: nunca copia
}
