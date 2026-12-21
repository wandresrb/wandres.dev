protocol Repositorio {
    associatedtype Modelo
    func todos() -> [Modelo]
}

extension Repositorio where Modelo: Identifiable {
    func buscar(_ id: Modelo.ID) -> Modelo? {
        todos().first { $0.id == id }
    }
}
