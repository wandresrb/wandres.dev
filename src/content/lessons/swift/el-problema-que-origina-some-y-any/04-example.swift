protocol Contenedor {
    associatedtype Elemento
    var cuenta: Int { get }
    mutating func agregar(_ nuevo: Elemento)
    subscript(indice: Int) -> Elemento { get }
}
