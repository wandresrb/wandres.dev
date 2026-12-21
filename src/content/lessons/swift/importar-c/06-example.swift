let puntos = [Punto(x: 0, y: 0), Punto(x: 1, y: 0), Punto(x: 0, y: 1)]
let area = region_area(r, puntos, puntos.count)   // valido: dura la llamada

let colgante = puntos.withUnsafeBufferPointer { $0.baseAddress }
// colgante ya no apunta a nada garantizado: el prestamo termino
