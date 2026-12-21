struct Tarea: Identifiable, Codable {
    let id = UUID()
    var titulo: String
    var completada = false
}
