@MainActor
final class ListaVM {
    private var tarea: Task<Void, Never>?

    func recargar() {
        tarea?.cancel()                                 // el trabajo tiene dueno
        tarea = Task {
            do { items = try await api.traer() }
            catch is CancellationError { }
            catch { self.error = error }                // los fallos existen
        }
    }
    deinit { tarea?.cancel() }
}
