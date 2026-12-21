@Reducer
struct Lista {
  @ObservableState
  struct State: Equatable {
    var items: IdentifiedArrayOf<Item> = []
    @Presents var detalle: Detalle.State?
  }
  enum Action {
    case itemTocado(Item.ID)
    case detalle(PresentationAction<Detalle.Action>)
  }
  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case let .itemTocado(id):
        state.detalle = Detalle.State(item: state.items[id: id])
        return .none
      case .detalle:
        return .none
      }
    }
    .ifLet(\.$detalle, action: \.detalle) {
      Detalle()
    }
  }
}
