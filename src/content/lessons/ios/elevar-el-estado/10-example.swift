@Observable
final class Cesta {
    var lineas: [Linea] = []                                  // unica fuente de verdad
    var total: Decimal { lineas.reduce(0) { $0 + $1.importe } } // derivacion, no estado
}
