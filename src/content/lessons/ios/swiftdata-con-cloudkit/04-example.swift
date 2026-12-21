@Model
final class Tarea {
    // Cada propiedad con valor por defecto: un registro antiguo puede no traerla
    var identidad: UUID = UUID()
    var titulo: String = ""
    var completada: Bool = false
    var creacion: Date = Date.now

    // Relacion opcional y con inversa declarada en el otro extremo
    var proyecto: Proyecto?

    // Contenido sensible cifrado de extremo a extremo: deja de ser consultable
    @Attribute(.allowsCloudEncryption) var notaPrivada: String = ""

    init(titulo: String) { self.titulo = titulo }
}
