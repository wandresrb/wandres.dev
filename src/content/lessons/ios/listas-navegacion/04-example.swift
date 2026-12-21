struct Tarea: Identifiable {
    let id = UUID()
    let titulo: String
}

let tareas = [Tarea(titulo: "Estudiar"), Tarea(titulo: "Entrenar")]

List(tareas) { tarea in
    Text(tarea.titulo)
}
