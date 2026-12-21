.sheet(item: $enEdicion) { tarea in
    NavigationStack(path: $rutaEdicion) {
        EditorTarea(tarea: tarea)
            .navigationDestination(for: RutaEdicion.self) { destino($0) }
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancelar") { ... } }
                ToolbarItem(placement: .confirmationAction) { Button("Guardar") { ... } }
            }
    }
}
