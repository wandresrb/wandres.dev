List {
    Section("Pendientes") {
        ForEach(pendientes) { FilaTarea(tarea: $0) }
    }

    Section {
        ForEach(hechas) { FilaTarea(tarea: $0) }
    } header: {
        Label("Completadas", systemImage: "checkmark.circle")
    } footer: {
        Text("Se archivan a los treinta dias.")
    }
}
