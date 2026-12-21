@Observable
final class EditorViewModel {
    private let repositorio: NotasRepository

    var titulo = ""
    var cuerpo = ""
    private(set) var guardando = false
    private(set) var error: String?

    init(repositorio: NotasRepository) { self.repositorio = repositorio }

    @MainActor
    func guardar() async {
        guard puedeGuardar, !guardando else { return }
        guardando = true
        defer { guardando = false }
        do { try await repositorio.guardar(titulo: titulo, cuerpo: cuerpo) }
        catch { self.error = error.localizedDescription }
    }
}

struct EditorView: View {
    @State private var modelo: EditorViewModel
    var body: some View {
        Form {
            TextField("Titulo", text: $modelo.titulo)
            Button("Guardar") { Task { await modelo.guardar() } }
                .disabled(!modelo.puedeGuardar || modelo.guardando)
        }
    }
}
