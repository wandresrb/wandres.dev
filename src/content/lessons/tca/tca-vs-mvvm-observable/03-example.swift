@Reducer
struct Buscador {
  @ObservableState
  struct State: Equatable {
    var consulta = ""
    var resultados: [Item] = []
    var cargando = false
  }
  enum Action {
    case consultaCambiada(String)
    case respuesta(Result<[Item], any Error>)
  }
  @Dependency(\.api) var api
  @Dependency(\.continuousClock) var reloj
  private enum ID { case busqueda }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case let .consultaCambiada(texto):
        state.consulta = texto
        state.cargando = true
        return .run { send in
          try await reloj.sleep(for: .milliseconds(300))
          await send(.respuesta(Result { try await api.buscar(texto) }))
        }
        .cancellable(id: ID.busqueda, cancelInFlight: true)
      case let .respuesta(resultado):
        state.cargando = false
        state.resultados = (try? resultado.get()) ?? []
        return .none
      }
    }
  }
}
