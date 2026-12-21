extension Bufer {
    subscript(i: Int) -> UInt8 {
        _read {
            yield almacen.bytes[i]
        }
        _modify {
            asegurarUnico()
            yield &almacen.bytes[i]
        }
    }
}
