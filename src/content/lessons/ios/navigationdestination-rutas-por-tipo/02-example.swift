NavigationStack(path: $path) {
    List(tareas) { tarea in
        NavigationLink(tarea.titulo, value: tarea)     // propone un valor
    }
    .navigationDestination(for: Tarea.self) { tarea in // interpreta el tipo
        DetalleTarea(tarea: tarea)
    }
}
