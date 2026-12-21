struct Nota: AppEntity {
    let id: UUID
    let titulo: String

    static let typeDisplayRepresentation: TypeDisplayRepresentation = "Nota"
    var displayRepresentation: DisplayRepresentation {
        DisplayRepresentation(title: "\(titulo)")
    }
    static let defaultQuery = ConsultaNotas()
}

struct ConsultaNotas: EntityStringQuery {
    func entities(for ids: [UUID]) async throws -> [Nota] {
        await Almacen.compartido.notas(ids: ids)
    }
    func entities(matching cadena: String) async throws -> [Nota] {
        await Almacen.compartido.buscarNotas(cadena)
    }
    func suggestedEntities() async throws -> [Nota] {
        await Almacen.compartido.notasRecientes(limite: 5)
    }
}
