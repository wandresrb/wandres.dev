actor Sesion: Identifiable {
    nonisolated let id: UUID = UUID()
    private var eventos: [String] = []

    func registrar(_ e: String) { eventos.append(e) }

    deinit {
        // El deinit se ejecuta fuera del turno del actor:
        // aqui solo se puede tocar estado no aislado.
        print("sesion terminada")
    }
}

// Es Sendable de forma automatica: puede cruzar dominios sin ceremonia.
func repartir(_ s: Sesion) async { await s.registrar("visita") }
