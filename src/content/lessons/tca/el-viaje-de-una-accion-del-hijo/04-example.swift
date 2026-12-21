@Reducer
struct Panel {
  @ObservableState
  struct State: Equatable {
    var contador = Contador.State()
    var historial: [Int] = []
  }
  enum Action {
    case contador(Contador.Action)
  }
  var body: some ReducerOf<Self> {
    Scope(state: \.contador, action: \.contador) {
      Contador()
    }
    Reduce { state, action in
      switch action {
      case .contador(.incrementar), .contador(.decrementar):
        state.historial.append(state.contador.cuenta)   // valor YA actualizado
        return .none
      case .contador:
        return .none
      }
    }
  }
}
