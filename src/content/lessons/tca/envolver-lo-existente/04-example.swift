// Lo que existe, con su historia encima
final class SyncManager {
  static let shared = SyncManager()
  func sync(force: Bool, completion: @escaping (NSError?) -> Void) { ... }
}

// La interfaz que querías: dominio, no mecánica
@DependencyClient
struct Sincronizacion {
  var ejecutar: @Sendable (_ forzada: Bool) async throws -> Void
}

extension Sincronizacion: DependencyKey {
  static let liveValue = Self(
    ejecutar: { forzada in
      try await withCheckedThrowingContinuation { c in
        SyncManager.shared.sync(force: forzada) { fallo in
          if let fallo { c.resume(throwing: fallo) } else { c.resume(returning: ()) }
        }
      }
    }
  )
}
