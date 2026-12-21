actor Sesion {
    nonisolated let id: UUID          // legible sin await desde cualquier sitio
    private var eventos: [Evento] = []

    nonisolated func resumir(_ datos: [Evento]) -> String {
        datos.map(\.nombre).joined(separator: ", ")   // no toca estado del actor
    }
}
