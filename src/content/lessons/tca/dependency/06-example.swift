@DependencyClient
struct ClienteAPI {
  var cargarArticulos: @Sendable () async throws -> [Articulo]
  var guardar: @Sendable (Articulo) async throws -> Void
}

extension ClienteAPI: DependencyKey {
  static let liveValue = ClienteAPI(
    cargarArticulos: { try await Backend.pedirArticulos() },
    guardar: { articulo in try await Backend.enviar(articulo) }
  )
}

extension DependencyValues {
  var clienteAPI: ClienteAPI {
    get { self[ClienteAPI.self] }
    set { self[ClienteAPI.self] = newValue }
  }
}
