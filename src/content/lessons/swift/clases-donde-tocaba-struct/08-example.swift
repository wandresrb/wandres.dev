indirect enum Expresion {          // recursivo y sigue siendo valor
    case literal(Double)
    case suma(Expresion, Expresion)
    case negacion(Expresion)
}

struct Nodo {                      // el array ya es indirecto
    var etiqueta: String
    var hijos: [Nodo]
}
