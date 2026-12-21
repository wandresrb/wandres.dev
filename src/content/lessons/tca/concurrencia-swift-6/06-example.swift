struct ClienteAPI: Sendable {
  var cargar: @Sendable (Item.ID) async throws -> [Item]
  var guardar: @Sendable (Item) async throws -> Void
}
