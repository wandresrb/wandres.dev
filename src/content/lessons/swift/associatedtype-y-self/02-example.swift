protocol Contenedor {
    associatedtype Elemento
    var cuenta: Int { get }
    mutating func anadir(_ item: Elemento)
    subscript(i: Int) -> Elemento { get }
}

struct Pila: Contenedor {
    private var items: [Int] = []
    var cuenta: Int { items.count }
    mutating func anadir(_ item: Int) { items.append(item) }   // Elemento = Int
    subscript(i: Int) -> Int { items[i] }
}
