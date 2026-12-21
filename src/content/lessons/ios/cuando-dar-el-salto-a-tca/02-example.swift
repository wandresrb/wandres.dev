@Reducer
struct Editor {
  @ObservableState
  struct State: Equatable {
    var titulo = ""
    var guardando = false
    var error: String?
  }

  enum Action: Equatable {
    case tituloCambio(String)
    case guardarTocado
    case guardadoTermino(Result<Void, EquatableError>)
  }

  @Dependency(\.notas) var notas

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case let .tituloCambio(texto):
        state.titulo = texto
        return .none
      case .guardarTocado:
        state.guardando = true
        return .run { [titulo = state.titulo] send in
          await send(.guardadoTermino(Result { try await notas.guardar(titulo) }))
        }
      case .guardadoTermino:
        state.guardando = false
        return .none
      }
    }
  }
}
