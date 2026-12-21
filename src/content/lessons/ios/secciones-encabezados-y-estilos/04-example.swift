struct GrupoTareas: Identifiable {
    let id: String            // por ejemplo, la fecha en formato estable
    let titulo: String
    let tareas: [Tarea]
}

List {
    ForEach(grupos) { grupo in
        Section(grupo.titulo) {
            ForEach(grupo.tareas) { FilaTarea(tarea: $0) }
        }
    }
}
