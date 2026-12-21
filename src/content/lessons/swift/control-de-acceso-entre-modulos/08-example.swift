@usableFromInline internal func normalizar(_ x: Double) -> Double { x / 100 }

@inlinable public func porcentaje(_ x: Double) -> Double {
    normalizar(x)          // el cuerpo viaja al cliente, y este simbolo con el
}
