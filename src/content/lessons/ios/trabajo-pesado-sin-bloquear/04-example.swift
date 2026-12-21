@MainActor
final class InformeViewModel {
    var filas: [Fila] = []

    nonisolated static func procesar(_ crudo: Data) throws -> [Fila] {
        try JSONDecoder().decode([Fila].self, from: crudo)
    }

    func recargar() async {
        let datos = try? await api.descargar()
        let filas = try? Self.procesar(datos ?? Data())  // fuera del actor
        self.filas = filas ?? []                          // vuelta al actor
    }
}
