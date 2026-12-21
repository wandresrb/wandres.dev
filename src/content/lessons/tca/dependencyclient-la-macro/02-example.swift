@DependencyClient
struct ClienteArticulos: Sendable {
  var cargar: @Sendable () async throws -> [Articulo]
  var buscar: @Sendable (_ texto: String, _ pagina: Int) async throws -> [Articulo]
  var guardar: @Sendable (_ articulo: Articulo) async throws -> Void
}
