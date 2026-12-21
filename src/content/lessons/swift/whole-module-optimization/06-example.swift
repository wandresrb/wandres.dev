@frozen
public struct Punto {          // disposicion congelada: el consumidor la conoce
    public var x: Double
    public var y: Double
    @inlinable public init(x: Double, y: Double) { self.x = x; self.y = y }
}

@inlinable
public func distancia(_ a: Punto, _ b: Punto) -> Double {
    ((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)).squareRoot()
}
