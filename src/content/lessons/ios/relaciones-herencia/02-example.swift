@Model
class Proyecto {
    var nombre: String
    @Relationship(deleteRule: .cascade) var tareas: [Tarea] = []
    init(nombre: String) { self.nombre = nombre }
}

@Model
class Tarea {
    var titulo: String
    var proyecto: Proyecto?      // el lado "muchos-a-uno"
    init(titulo: String) { self.titulo = titulo }
}
