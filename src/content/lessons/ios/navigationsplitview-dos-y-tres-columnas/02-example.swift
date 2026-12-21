struct Biblioteca: View {
    @State private var seleccion: Tarea.ID?

    var body: some View {
        NavigationSplitView {
            List(tareas, selection: $seleccion) { tarea in
                Text(tarea.titulo)
            }
            .navigationTitle("Tareas")
        } detail: {
            if let id = seleccion {
                DetalleTarea(id: id)
            } else {
                ContentUnavailableView("Sin selección", systemImage: "sidebar.left")
            }
        }
    }
}
