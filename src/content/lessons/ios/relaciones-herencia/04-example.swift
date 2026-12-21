@Model
class Elemento {
    var titulo: String
    var creado: Date
    init(titulo: String) { self.titulo = titulo; self.creado = .now }
}

@Model
class Nota: Elemento {
    var contenido: String = ""
}

@Model
class Recordatorio: Elemento {
    var fecha: Date = .now
    var completado = false
}
