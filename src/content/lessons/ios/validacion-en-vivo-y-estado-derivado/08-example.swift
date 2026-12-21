enum Disponibilidad { case sinComprobar, comprobando, libre, ocupado, error }

@State private var disponibilidad: Disponibilidad = .sinComprobar

.task(id: formulario.usuario) {
    guard formulario.usuario.count >= 3 else {
        disponibilidad = .sinComprobar; return
    }
    disponibilidad = .comprobando
    do {
        try await Task.sleep(for: .milliseconds(400))
        disponibilidad = try await servicio.estaLibre(formulario.usuario)
            ? .libre : .ocupado
    } catch is CancellationError {
        // Otra pulsación llegó antes: no toques el estado.
    } catch {
        disponibilidad = .error
    }
}
