@Observable @MainActor
final class ListaTareas {
    private(set) var tareas: [Tarea] = []      // dominio: solo el modelo lo muta
    private(set) var cargando = false

    func alternar(_ id: Tarea.ID) { /* intencion, no mutacion directa */ }
    func cargar() async { /* frescura, reintentos, error */ }
}

struct VistaTareas: View {
    @Environment(ListaTareas.self) private var lista   // dominio inyectado
    @State private var busqueda = ""                   // interfaz, local y efimero

    var body: some View {
        List(lista.tareas.filter { busqueda.isEmpty || $0.titulo.contains(busqueda) }) { t in
            Text(t.titulo)
        }
        .searchable(text: $busqueda)
    }
}
