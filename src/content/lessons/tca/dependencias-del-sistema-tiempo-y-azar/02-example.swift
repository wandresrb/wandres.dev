@Reducer
struct Temporizador {
  @Dependency(\.continuousClock) var clock

  func reduce(into state: inout State, action: Action) -> Effect<Action> {
    switch action {
    case .iniciar:
      return .run { send in
        for await _ in clock.timer(interval: .seconds(1)) {
          await send(.tick)
        }
      }
      .cancellable(id: CancelID.temporizador)

    case .tick:
      state.segundos += 1
      return .none
    }
  }
}
