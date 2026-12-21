// CORRECTO: el destino esta disponible desde el primer instante
NavigationStack(path: $path) {
    Raiz()
        .navigationDestination(for: Tarea.self) { DetalleTarea(tarea: $0) }
}

// FRAGIL: dentro de una fila de List, que solo existe si esa fila esta visible
List(tareas) { tarea in
    FilaTarea(tarea: tarea)
        .navigationDestination(for: Tarea.self) { DetalleTarea(tarea: $0) }
}
