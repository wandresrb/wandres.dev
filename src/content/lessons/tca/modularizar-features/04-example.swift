// Módulo APIClientInterface: liviano, sin red real
@DependencyClient
struct APIClient {
  var perfil: (_ id: Int) async throws -> Perfil
  var guardar: (_ perfil: Perfil) async throws -> Void
}

extension APIClient: TestDependencyKey {
  static let testValue = APIClient()   // falla si se llama sin sobrescribir
}

extension DependencyValues {
  var apiClient: APIClient {
    get { self[APIClient.self] }
    set { self[APIClient.self] = newValue }
  }
}
