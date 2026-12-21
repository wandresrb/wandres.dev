List(tareas) { tarea in
    HStack {
        Image(systemName: "circle")
        VStack(alignment: .leading) {
            Text(tarea.titulo).font(.headline)
            Text("Pendiente").font(.caption).foregroundStyle(.secondary)
        }
    }
}
