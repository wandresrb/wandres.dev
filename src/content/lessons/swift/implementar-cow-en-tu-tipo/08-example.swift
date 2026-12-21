extension Bufer: Equatable, CustomStringConvertible {
    static func == (a: Bufer, b: Bufer) -> Bool {
        a.almacen === b.almacen || a.almacen.bytes == b.almacen.bytes
    }
    var description: String { "Bufer(\(count) bytes)" }
}
