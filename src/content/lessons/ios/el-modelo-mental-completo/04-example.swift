// Un modelo pensado para durar: identidad estable, campos opcionales
// para el futuro y una version explicita del esquema.
@Model
final class Tarea {
    #Unique<Tarea>([\.identificador])
    var identificador: UUID
    var titulo: String
    var completada: Bool
    var actualizadaEn: Date          // clave para resolver conflictos
    var etiquetas: [String] = []     // anadido en v2 con valor por defecto

    init(titulo: String) {
        self.identificador = UUID()
        self.titulo = titulo
        self.completada = false
        self.actualizadaEn = .now
    }
}
