try await withTaskCancellationHandler {
    try await lector.leerHastaElFinal()
} onCancel: {
    lector.abortar()                   // sincrono, Sendable, y quiza en otro hilo
}
