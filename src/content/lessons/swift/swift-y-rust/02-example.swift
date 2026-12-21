final class Nodo {
    var valor: Int
    var siguiente: Nodo?        // referencia fuerte
    weak var anterior: Nodo?    // debil: rompe el ciclo
    init(_ v: Int) { valor = v }
}

var a: Nodo? = Nodo(1)          // cuenta = 1
let b = a                       // cuenta = 2
a = nil                         // cuenta = 1, el objeto sigue vivo
