func suma(_ v: Span<Double>) -> Double {
    var t = 0.0
    for i in v.indices { t += v[i] }
    return t
}

let numeros = [1.0, 2.0, 3.0]
let total = suma(numeros.span)   // sin copia, sin puntero crudo, sin ambito anidado
