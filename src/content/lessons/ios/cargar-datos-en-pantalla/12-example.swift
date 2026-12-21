@MainActor
func recargar() async {
    do {
        estado = .exito(try await api.listar())   // sustitución atómica
    } catch is CancellationError {
        // el usuario soltó y se fue: no tocamos nada
    } catch {
        // mantener los datos viejos y avisar aparte
        mensaje = error.localizedDescription
    }
}
