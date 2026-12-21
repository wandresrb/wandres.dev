struct Punto {
    var x: Double
    var y: Double
    func distanciaAlOrigen() -> Double {
        (x * x + y * y).squareRoot()
    }
}

let p = Punto(x: 3, y: 4)   // init por miembros, automático en structs
print(p.distanciaAlOrigen()) // 5.0
