@MainActor
final class VistaModelo: ObservableObject {
    @Published var perfil: Perfil?
    private var carga: Task<Void, Never>?          // guardar el manejador

    func cargar() {                                 // metodo sincrono
        carga = Task {                              // raiz nueva, no hija
            let p = try? await api.perfil()
            self.perfil = p                         // hereda MainActor: sin salto
        }
    }

    func cancelar() { carga?.cancel(); carga = nil }
}
