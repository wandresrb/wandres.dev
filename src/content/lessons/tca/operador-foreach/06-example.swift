@Reducer
struct Fila {
  @ObservableState
  struct State: Equatable, Identifiable {
    let id: UUID
    var segundos = 0
  }
  enum Action {
    case alAparecer
    case tick
    case delegate(Delegate)
    enum Delegate { case pidioBorrarse }
  }

  @Dependency(\.continuousClock) var clock

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .alAparecer:
        return .run { send in
          for await _ in self.clock.timer(interval: .seconds(1)) {
            await send(.tick)
          }
        }
      case .tick:
        state.segundos += 1
        return .none
      case .delegate:
        return .none
      }
    }
  }
}
