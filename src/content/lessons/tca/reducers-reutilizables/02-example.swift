@Reducer
struct Buscador<Elemento: Equatable & Identifiable & Sendable> {
  @ObservableState
  struct State: Equatable {
    var consulta = ""
    var resultados: IdentifiedArrayOf<Elemento> = []
    var cargando = false
  }

  enum Action: Equatable {
    case consultaCambiada(String)
    case respuesta([Elemento])
  }

  let buscar: @Sendable (String) async throws -> [Elemento]

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case let .consultaCambiada(texto):
        state.consulta = texto
        state.cargando = true
        return .run { envia in
          try await envia(.respuesta(try await buscar(texto)))
        }
        .debounce(id: CancelID.busqueda, for: .milliseconds(300), scheduler: DispatchQueue.main)
      case let .respuesta(items):
        state.cargando = false
        state.resultados = IdentifiedArray(uniqueElements: items)
        return .none
      }
    }
  }

  private enum CancelID { case busqueda }
}
