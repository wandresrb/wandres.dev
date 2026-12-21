extension Bufer {
    private mutating func asegurarUnico() {
        if !isKnownUniquelyReferenced(&almacen) {
            almacen = Almacen(copiando: almacen)
        }
    }

    mutating func append(_ byte: UInt8) {
        asegurarUnico()
        almacen.bytes.append(byte)
    }

    mutating func removeAll() {
        asegurarUnico()
        almacen.bytes.removeAll()
    }
}
