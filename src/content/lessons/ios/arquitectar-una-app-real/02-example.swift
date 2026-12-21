// Dominio: puro, sin SwiftData, sin URLSession, sin SwiftUI.
struct Tarea: Identifiable, Sendable, Equatable {
    let id: UUID
    var titulo: String
    var completada: Bool
    var actualizadaEn: Date
    var listaID: UUID
}

protocol RepositorioTareas: Sendable {
    func tareas(de lista: UUID) async throws -> [Tarea]
    func guardar(_ tarea: Tarea) async throws
    func observarCambios(de lista: UUID) -> AsyncStream<[Tarea]>
}

// Datos: la implementacion vive en otro modulo y nadie la importa
// salvo el punto de composicion de la app.
actor RepositorioSwiftData: RepositorioTareas { /* ... */ }
