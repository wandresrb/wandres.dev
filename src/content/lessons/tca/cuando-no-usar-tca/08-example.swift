// Peldano cuatro: el bucle a mano, sin ninguna libreria
@Observable
final class Bucle<Estado, Accion> {
  private(set) var estado: Estado
  private let reducir: (inout Estado, Accion) -> Void

  init(_ inicial: Estado, reducir: @escaping (inout Estado, Accion) -> Void) {
    self.estado = inicial
    self.reducir = reducir
  }
  func enviar(_ accion: Accion) { reducir(&estado, accion) }
}
