struct Lista: View {
    @State private var mostrandoNueva = false

    var body: some View {
        NavigationStack {
            List { /* … */ }
                .toolbar {
                    Button("Añadir", systemImage: "plus") {
                        mostrandoNueva = true
                    }
                }
                .sheet(isPresented: $mostrandoNueva) {
                    NuevaTarea()
                }
        }
    }
}
