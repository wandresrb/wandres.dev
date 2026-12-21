// La ceremonia previa, escrita íntegramente a mano
struct Contador: Reducer {
  struct State: Equatable { var cuenta = 0 }

  @CasePathable
  enum Action { case incrementar, decrementar }

  @ReducerBuilder<State, Action>
  var body: some Reducer<State, Action> {
    Reduce { state, action in
      switch action {
      case .incrementar: state.cuenta += 1; return .none
      case .decrementar: state.cuenta -= 1; return .none
      }
    }
  }
}
