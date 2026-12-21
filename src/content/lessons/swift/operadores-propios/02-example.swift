struct Vector2D {
    var x: Double
    var y: Double

    static func + (izq: Vector2D, der: Vector2D) -> Vector2D {
        Vector2D(x: izq.x + der.x, y: izq.y + der.y)
    }

    static prefix func - (v: Vector2D) -> Vector2D {
        Vector2D(x: -v.x, y: -v.y)
    }

    static func * (v: Vector2D, escalar: Double) -> Vector2D {
        Vector2D(x: v.x * escalar, y: v.y * escalar)
    }

    static func += (izq: inout Vector2D, der: Vector2D) {
        izq = izq + der
    }
}

let suma = Vector2D(x: 1, y: 2) + Vector2D(x: 3, y: 4)   // 4, 6
