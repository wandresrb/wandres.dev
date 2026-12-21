@Reducer
struct Lista {
  @ObservableState
  struct State: Equatable {
    var items: IdentifiedArrayOf<Item> = []
    @Presents var detalle: Detalle.State?
  }

  enum Action {
    case filaTocada(Item.ID)
    case detalle(PresentationAction<Detalle.Action>)
  }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case let .filaTocada(id):
        guard let item = state.items[id: id] else { return .none }
        state.detalle = Detalle.State(item: item)   // presentar
        return .none
      case .detalle(.dismiss):
        return .none                                 // el nil ya lo puso TCA
      case .detalle:
        return .none
      }
    }
    .ifLet(\.$detalle, action: \.detalle) { Detalle() }
  }
}
