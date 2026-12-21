struct ListaTareas: View {
    @State private var tareas: [Tarea]
    @State private var seleccion = Set<Tarea.ID>()
    @Environment(\.editMode) private var editMode

    var body: some View {
        List(selection: $seleccion) {
            ForEach(tareas) { FilaTarea(tarea: $0) }
                .onDelete { indices in tareas.remove(atOffsets: indices) }
                .onMove { origen, destino in
                    tareas.move(fromOffsets: origen, toOffset: destino)
                }
        }
        .toolbar {
            EditButton()
            if editMode?.wrappedValue.isEditing == true {
                Button("Borrar seleccion") { borrar(seleccion) }
                    .disabled(seleccion.isEmpty)
            }
        }
    }
}
