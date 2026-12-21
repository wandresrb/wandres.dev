actor IndiceBusqueda {
    private var tabla: [String: [Item.ID]] = [:]

    func indexar(_ items: [Item]) {
        for item in items {
            tabla[item.clave, default: []].append(item.id)
        }
    }

    func buscar(_ termino: String) -> [Item.ID] { tabla[termino] ?? [] }
}
