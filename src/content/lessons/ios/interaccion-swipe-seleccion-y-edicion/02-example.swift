FilaTarea(tarea: tarea)
    .swipeActions(edge: .trailing, allowsFullSwipe: true) {
        Button(role: .destructive) {
            borrar(tarea)
        } label: {
            Label("Borrar", systemImage: "trash")
        }
        Button {
            posponer(tarea)
        } label: {
            Label("Posponer", systemImage: "clock")
        }
        .tint(.orange)
    }
    .swipeActions(edge: .leading) {
        Button {
            marcarHecha(tarea)
        } label: {
            Label("Hecha", systemImage: "checkmark")
        }
        .tint(.green)
    }
