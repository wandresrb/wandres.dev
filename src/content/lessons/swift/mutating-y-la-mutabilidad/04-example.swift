struct Vector {
    var x, y: Double
    func escalado(_ k: Double) -> Vector { Vector(x: x * k, y: y * k) }   // devuelve
    mutating func escalar(_ k: Double) { x *= k; y *= k }                 // muta
}
