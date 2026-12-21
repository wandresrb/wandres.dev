// Antes: singleton mutable sin dueño
final class Ajustes { static var compartidos = Ajustes() }

// Despues: el subsistema entero declara su dominio
@MainActor final class Ajustes { static let compartidos = Ajustes() }
