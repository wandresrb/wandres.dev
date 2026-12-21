@Reducer
struct Contador {
  @ObservableState
  struct State: Equatable { var cuenta = 0 }
  enum Action { case incrementar, decrementar }
  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .incrementar: state.cuenta += 1; return .none
      case .decrementar: state.cuenta -= 1; return .none
      }
    }
  }
}

// Lo que la expansión añade, en esencia:
// extension Contador: ComposableArchitecture.Reducer {}
// @CasePathable @dynamicMemberLookup enum Action { ... }
// typealias State = ...  /  typealias Action = ...
