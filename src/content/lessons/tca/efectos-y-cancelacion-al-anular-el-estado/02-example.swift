@Reducer
struct Edicion {
  @ObservableState
  struct State: Equatable { var texto = ""; var latidos = 0 }
  enum Action { case alAparecer, latido, textoCambio(String) }

  @Dependency(\.continuousClock) var clock

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .alAparecer:
        return .run { send in
          for await _ in self.clock.timer(interval: .seconds(1)) {
            await send(.latido)
          }
        }
      case .latido:
        state.latidos += 1
        return .none
      case let .textoCambio(t):
        state.texto = t
        return .none
      }
    }
  }
}
