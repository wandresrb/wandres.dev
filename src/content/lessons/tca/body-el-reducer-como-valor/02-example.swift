// Puerta 1: la hoja. Escribes comportamiento.
@Reducer
struct Contador {
  @ObservableState struct State: Equatable { var cuenta = 0 }
  enum Action { case incrementar, decrementar }

  func reduce(into state: inout State, action: Action) -> Effect<Action> {
    switch action {
    case .incrementar: state.cuenta += 1; return .none
    case .decrementar: state.cuenta -= 1; return .none
    }
  }
}
