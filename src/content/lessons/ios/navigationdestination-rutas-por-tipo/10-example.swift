enum RutaTareas: Hashable {
    case detalle(id: Tarea.ID)
    case edicion(id: Tarea.ID)
    case adjuntos(id: Tarea.ID, filtro: Filtro)
}

extension View {
    func rutasDeTareas() -> some View {
        navigationDestination(for: RutaTareas.self) { ruta in
            switch ruta {
            case .detalle(let id):        DetalleTarea(id: id)
            case .edicion(let id):        EditorTarea(id: id)
            case .adjuntos(let id, let f): Adjuntos(id: id, filtro: f)
            }
        }
    }
}
