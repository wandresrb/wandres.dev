actor Documento: Hashable, CustomStringConvertible {
    let id: UUID
    private var contenido: String

    init(id: UUID, contenido: String) {
        self.id = id
        self.contenido = contenido
    }

    nonisolated var description: String { "Documento \(id)" }

    nonisolated static func == (a: Documento, b: Documento) -> Bool { a.id == b.id }
    nonisolated func hash(into h: inout Hasher) { h.combine(id) }

    // nonisolated func vaciar() { contenido = "" }   // error: toca estado aislado

    func reemplazar(por texto: String) { contenido = texto }
}
