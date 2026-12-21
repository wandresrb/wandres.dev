struct ClienteArticulos: Sendable {
  var cargar: @Sendable () async throws -> [Articulo]
  var buscar: @Sendable (_ texto: String) async throws -> [Articulo]
  var guardar: @Sendable (_ articulo: Articulo) async throws -> Void
  var borrar: @Sendable (_ id: Articulo.ID) async throws -> Void
}
