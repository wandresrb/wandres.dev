struct ListaTareas: View {
    @Query private var tareas: [Tarea]

    var body: some View {
        List(tareas) { tarea in
            Text(tarea.titulo)
        }
    }
}
