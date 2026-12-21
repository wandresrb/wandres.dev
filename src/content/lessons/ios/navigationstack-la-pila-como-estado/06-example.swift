struct App: View {
    @State private var path: [Tarea] = []

    var body: some View {
        NavigationStack(path: $path) {
            ListaDeTareas()
                .navigationDestination(for: Tarea.self) { Detalle(tarea: $0) }
        }
    }
}
