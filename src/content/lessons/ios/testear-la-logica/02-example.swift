// La frontera: describe lo que el modelo NECESITA, no lo que el servicio SABE hacer.
protocol RepositorioTareas: Sendable {
    func cargar() async throws -> [Tarea]
    func guardar(_ tarea: Tarea) async throws
}

@Observable @MainActor
final class ListaTareasModel {
    enum Estado: Equatable { case inactivo, cargando, listo, fallo(String) }
    private(set) var tareas: [Tarea] = []
    private(set) var estado: Estado = .inactivo
    private let repositorio: any RepositorioTareas
    init(repositorio: any RepositorioTareas) { self.repositorio = repositorio }

    func cargar() async {
        estado = .cargando
        do {
            tareas = try await repositorio.cargar()
            estado = .listo
        } catch {
            estado = .fallo(String(describing: error))
        }
    }
}
