protocol Forma { func area() -> Double }
struct Poligono: Forma {                 // grande: no cabe en el contenedor
    var vertices: [CGPoint]
    func area() -> Double { 0 }
}

let sueltas: [any Forma] = [Poligono(vertices: [])]  // caja con conteo propio
let cerradas: [Poligono] = [Poligono(vertices: [])]  // sin existencial, sin caja
