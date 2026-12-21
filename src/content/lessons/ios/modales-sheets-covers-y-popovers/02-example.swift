struct Lista: View {
    @State private var enEdicion: Tarea?          // por elemento, no por bandera

    var body: some View {
        List(tareas) { tarea in
            Button(tarea.titulo) { enEdicion = tarea }
        }
        .sheet(item: $enEdicion) { tarea in
            EditorTarea(tarea: tarea)
        }
    }
}
