List {
    ForEach(tareas) { Text($0.titulo) }
        .onDelete { indices in
            for i in indices { context.delete(tareas[i]) }
        }
}
