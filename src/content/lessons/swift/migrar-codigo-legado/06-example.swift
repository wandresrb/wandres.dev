// Destino 1: era una clase compartida sin necesidad
struct Sesion: Sendable { let id: UUID; let inicio: Date }

// Destino 2: estado que muta y tiene un subsistema propio
actor RegistroDeEventos { private var pendientes: [Evento] = [] }

// Destino 3: envoltorio sobre algo ya sincronizado por debajo
final class ColaNativa: @unchecked Sendable { /* cerrojo propio */ }
