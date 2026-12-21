struct Pila<Elemento> {
    private(set) var items: [Elemento] = []
    mutating func apilar(_ x: Elemento) { items.append(x) }
    mutating func desapilar() -> Elemento? { items.popLast() }
}

extension Pila: Equatable where Elemento: Equatable {}
extension Pila: Hashable where Elemento: Hashable {}
extension Pila: Sendable where Elemento: Sendable {}
