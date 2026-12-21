protocol Transformable {
    mutating func normalizar()            // efecto
    func normalizada() -> Self            // resultado
}

extension Transformable {
    func normalizada() -> Self {
        var copia = self
        copia.normalizar()
        return copia
    }
}
