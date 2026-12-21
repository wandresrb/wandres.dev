struct Grande: Figura { var a, b, c, d, e: Double; var area: Double { a } }

let dentro: any Figura = Circulo(radio: 1)   // cabe en el buffer: sin asignacion
let fuera:  any Figura = Grande(a: 1, b: 2, c: 3, d: 4, e: 5)  // al monton
