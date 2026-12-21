import SwiftData

@Model
class Tarea {
    var titulo: String
    var completada: Bool
    var creada: Date

    init(titulo: String, completada: Bool = false) {
        self.titulo = titulo
        self.completada = completada
        self.creada = .now
    }
}
