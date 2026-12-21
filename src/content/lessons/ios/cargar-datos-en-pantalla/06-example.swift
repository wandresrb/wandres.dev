@MainActor
func cargar() async {
    estado = .cargando
    do {
        let items = try await api.listar()
        estado = .exito(items)
    } catch is CancellationError {
        estado = .inicial              // la vista se fue: no es un fallo
    } catch {
        estado = .fallo(error)
    }
}
