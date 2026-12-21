@State private var envio: Task<Void, Never>?

Button("Enviar") {
    envio?.cancel()                        // no acumules tareas
    envio = Task { await enviarFormulario() }
}
.onDisappear { envio?.cancel() }
