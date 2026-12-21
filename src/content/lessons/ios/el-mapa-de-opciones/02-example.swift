// Acotado por diseno: preferencias del usuario
UserDefaults.standard.set(true, forKey: "mostrarCompletadas")

// Crece con el uso: pertenece a un almacen consultable
@Model final class Nota {
    var titulo: String
    var creada: Date
    init(titulo: String, creada: Date = .now) {
        self.titulo = titulo
        self.creada = creada
    }
}
