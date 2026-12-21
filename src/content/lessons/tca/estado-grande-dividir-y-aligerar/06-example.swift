@DependencyClient
struct AlmacenDeAdjuntos {
  var cargar: @Sendable (UUID) async throws -> Data
  var guardar: @Sendable (UUID, Data) async throws -> Void
}

@ObservableState
struct State: Equatable {
  var adjuntoID: UUID?     // ocho megabytes convertidos en dieciseis bytes
  var cargando = false
}
