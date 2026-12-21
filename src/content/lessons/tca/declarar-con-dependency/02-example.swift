@Reducer
struct Feature {
  @Dependency(\.uuid) var uuid
  @Dependency(\.date.now) var ahora
  @Dependency(\.continuousClock) var clock

  @ObservableState
  struct State: Equatable { var items: [Item] = [] }

  enum Action { case guardarPulsado }

  func reduce(into state: inout State, action: Action) -> Effect<Action> {
    switch action {
    case .guardarPulsado:
      state.items.append(Item(id: uuid(), creado: ahora))
      return .none
    }
  }
}
