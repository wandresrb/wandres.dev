func reduce(into state: inout State, action: Action) -> Effect<Action> {
  switch action {
  case .incrementar:
    state.cuenta += 1
    return .none
  }
}
