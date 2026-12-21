NavigationStack {
    List(tareas) { tarea in
        NavigationLink(tarea.titulo) {
            DetalleTarea(tarea: tarea)      // pantalla destino
        }
    }
    .navigationTitle("Tareas")
}
