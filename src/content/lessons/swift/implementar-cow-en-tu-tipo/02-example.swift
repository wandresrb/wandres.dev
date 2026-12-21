private final class Almacen {
    var bytes: [UInt8]
    init(bytes: [UInt8]) { self.bytes = bytes }
    init(copiando otro: Almacen) { self.bytes = otro.bytes }
}

struct Bufer {
    private var almacen: Almacen

    init(_ bytes: [UInt8] = []) {
        almacen = Almacen(bytes: bytes)
    }

    var count: Int { almacen.bytes.count }
}
