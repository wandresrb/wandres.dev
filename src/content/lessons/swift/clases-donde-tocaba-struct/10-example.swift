struct Buffer {
    private final class Caja { var bytes: [UInt8]; init(_ b: [UInt8]) { bytes = b } }
    private var caja: Caja

    var bytes: [UInt8] {
        get { caja.bytes }
        set {
            if !isKnownUniquelyReferenced(&caja) { caja = Caja(caja.bytes) }
            caja.bytes = newValue
        }
    }
}
