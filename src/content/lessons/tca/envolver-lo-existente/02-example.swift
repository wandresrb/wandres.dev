@DependencyClient
struct SesionCliente {
  var usuarioActual: @Sendable () -> Usuario?
  var iniciar: @Sendable (_ correo: String, _ clave: String) async throws -> Usuario
  var cerrar: @Sendable () async -> Void
  var cambios: @Sendable () -> AsyncStream<Usuario?> = { .never }
}

extension SesionCliente: DependencyKey {
  static let liveValue = Self(
    usuarioActual: { SessionManager.shared.currentUser.map(Usuario.init) },
    iniciar: { correo, clave in
      Usuario(try await SessionManager.shared.login(email: correo, password: clave))
    },
    cerrar: { await SessionManager.shared.logout() },
    cambios: {
      AsyncStream { continuacion in
        let token = SessionManager.shared.observe { continuacion.yield($0.map(Usuario.init)) }
        continuacion.onTermination = { _ in SessionManager.shared.removeObserver(token) }
      }
    }
  )
  static let testValue = Self()
}
