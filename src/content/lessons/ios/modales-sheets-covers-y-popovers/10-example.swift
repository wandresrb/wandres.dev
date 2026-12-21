.sheet(item: $enEdicion) { tarea in
    Editor(tarea: tarea)
        .interactiveDismissDisabled(hayCambios)
}
