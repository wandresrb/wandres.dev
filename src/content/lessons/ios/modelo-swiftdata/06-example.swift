struct AñadirTarea: View {
    @Environment(\.modelContext) private var context
    @State private var titulo = ""

    var body: some View {
        Form {
            TextField("Título", text: $titulo)
            Button("Guardar") {
                let tarea = Tarea(titulo: titulo)
                context.insert(tarea)        // se guarda automáticamente
            }
        }
    }
}
