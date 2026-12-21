@Reducer
struct Lista {
  @ObservableState
  struct State: Equatable {
    @Presents var destino: Destino.State?
  }

  enum Action {
    case destino(PresentationAction<Destino.Action>)
    case filaPulsada(Int)
  }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      return .none
    }
    .ifLet(\.$destino, action: \.destino)
  }
}
