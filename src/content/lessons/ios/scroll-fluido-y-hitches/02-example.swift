// Mal: se ordena y se construye el formateador en cada evaluacion del cuerpo
var body: some View {
    List(tareas.sorted { $0.fecha < $1.fecha }) { tarea in
        Text(tarea.fecha.formatted(.dateTime.day().month().year()))
    }
}

// Bien: el orden vive en el modelo y el formateador es un valor estatico
private static let formato = Date.FormatStyle.dateTime.day().month().year()

var body: some View {
    List(modelo.tareasOrdenadas) { tarea in
        Text(tarea.fecha, format: Self.formato)
    }
}
