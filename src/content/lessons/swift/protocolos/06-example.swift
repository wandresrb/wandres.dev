extension Describible {
    func resumen() -> String {
        "→ \(descripcion)"   // implementación por defecto para TODOS
    }
}

struct Pelicula: Describible {
    let titulo: String
    var descripcion: String { "Película: \(titulo)" }
    // no hace falta implementar resumen(): hereda el de la extensión
}
