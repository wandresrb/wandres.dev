// iOS 16 en adelante: el enlace propone un VALOR, no una vista
NavigationStack {
    List(tareas) { tarea in
        NavigationLink(tarea.titulo, value: tarea)
    }
    .navigationDestination(for: Tarea.self) { tarea in
        Detalle(tarea: tarea)
    }
}
