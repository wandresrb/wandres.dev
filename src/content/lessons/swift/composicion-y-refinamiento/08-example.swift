protocol Contenedor {
    associatedtype Elemento
    var items: [Elemento] { get }
}

extension Contenedor {
    var cuenta: Int { items.count }                 // para todos
}

extension Contenedor where Elemento: Numeric {
    var total: Elemento { items.reduce(.zero, +) }  // solo si el elemento suma
}

extension Contenedor where Elemento: Equatable {
    func contiene(_ x: Elemento) -> Bool { items.contains(x) }
}
