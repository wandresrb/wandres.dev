struct Libro: Describible {
    let titulo: String
    var descripcion: String { "Libro: \(titulo)" }
    func resumen() -> String { descripcion }
}
