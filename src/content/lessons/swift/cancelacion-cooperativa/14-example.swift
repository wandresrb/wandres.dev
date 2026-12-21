try await withTaskCancellationHandler {
    try await lector.leerHastaElFinal()      // espera opaca al runtime
} onCancel: {
    lector.abortar()                         // sincrono, Sendable, otro hilo
}
