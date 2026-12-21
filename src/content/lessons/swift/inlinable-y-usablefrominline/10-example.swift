// Version 1.0 publicada como inlinable
@inlinable public func promedio(_ xs: [Double]) -> Double {
    xs.reduce(0, +) / Double(xs.count)     // divide por cero con array vacio
}

// Version 1.1 que corrige el caso vacio: los clientes viejos siguen fallando
@inlinable public func promedio(_ xs: [Double]) -> Double {
    xs.isEmpty ? 0 : xs.reduce(0, +) / Double(xs.count)
}
