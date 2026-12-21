@DependencyClient
struct APIClient {
  var perfil: () async throws -> Usuario
}

extension APIClient: DependencyKey {
  static let liveValue = APIClient(perfil: { try await Red.pedirPerfil() })
  static let previewValue = APIClient(perfil: { .ejemplo })
  // testValue lo genera la macro: cada endpoint falla si el test no lo sobrescribe
}
