struct NuevaTarea: View {
    @State private var titulo = ""
    @State private var prioridad = 1
    @State private var urgente = false

    var body: some View {
        Form {
            Section("Detalles") {
                TextField("Título", text: $titulo)
                Stepper("Prioridad: \(prioridad)", value: $prioridad, in: 1...5)
                Toggle("Urgente", isOn: $urgente)
            }
        }
    }
}
