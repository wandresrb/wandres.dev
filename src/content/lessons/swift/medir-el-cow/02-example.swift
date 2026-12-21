final class Almacen {
    static let copias = Atomic<Int>(0)
    var bytes: [UInt8]

    init(bytes: [UInt8]) { self.bytes = bytes }

    init(copiando otro: Almacen) {
        Self.copias.wrappingAdd(1, ordering: .relaxed)
        self.bytes = otro.bytes
    }
}
