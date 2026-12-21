@frozen
public struct MiBuffer<Element> {
    @usableFromInline internal var _almacen: _Almacen

    @inlinable
    public subscript(i: Int) -> Element {
        @inline(__always) get { _almacen[i] }
        _modify { yield &_almacen[i] }        // presta, no copia
    }

    @_transparent
    public var isEmpty: Bool { count == 0 }   // se expande antes de optimizar
}
