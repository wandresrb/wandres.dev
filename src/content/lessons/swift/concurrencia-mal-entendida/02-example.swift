final class ListaVM {
    func cargar() {
        Task { self.items = await api.traer() }        // nadie la posee
    }
    func refrescar() {
        Task { self.items = await api.traer() }        // ni esta
    }
}
