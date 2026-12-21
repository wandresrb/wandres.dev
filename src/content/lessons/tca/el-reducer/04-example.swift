@Reducer
struct Contador {
  @ObservableState struct State: Equatable { var cuenta = 0 }
  enum Action { case incrementarPulsado, decrementarPulsado }

  func reduce(into state: inout State, action: Action) -> Effect<Action> {
    switch action {
    case .incrementarPulsado:
      state.cuenta += 1
      return .none
    case .decrementarPulsado:
      state.cuenta -= 1
      return .none
    }
  }
}
