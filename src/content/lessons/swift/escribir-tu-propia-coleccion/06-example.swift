final class Nodo<T> {
    let valor: T
    var siguiente: Nodo<T>?
    init(_ valor: T, siguiente: Nodo<T>? = nil) {
        self.valor = valor
        self.siguiente = siguiente
    }
}

struct Lista<T>: Collection {
    private let cabeza: Nodo<T>?
    private let longitud: Int

    struct Indice: Comparable {
        fileprivate let nodo: Nodo<T>?
        fileprivate let salto: Int
        static func == (a: Indice, b: Indice) -> Bool { a.salto == b.salto }
        static func < (a: Indice, b: Indice) -> Bool { a.salto < b.salto }
    }

    var startIndex: Indice { Indice(nodo: cabeza, salto: 0) }
    var endIndex: Indice { Indice(nodo: nil, salto: longitud) }

    func index(after i: Indice) -> Indice {
        Indice(nodo: i.nodo?.siguiente, salto: i.salto + 1)
    }

    subscript(position: Indice) -> T {
        guard let nodo = position.nodo else {
            preconditionFailure("indice fuera de rango")
        }
        return nodo.valor
    }
}
