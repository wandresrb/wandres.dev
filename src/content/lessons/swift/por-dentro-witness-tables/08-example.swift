struct Punto: Figura { var x, y: Double; var area: Double { 0 } }        // 2 palabras
struct Matriz: Figura { var a, b, c, d, e, f: Double; var area: Double { a } } // 6

let dentro: any Figura = Punto(x: 1, y: 2)      // sin asignacion de memoria
let fuera:  any Figura = Matriz(a: 1, b: 2, c: 3, d: 4, e: 5, f: 6)  // caja en el monton
