@Reducer
struct Lista {
  @Reducer
  enum Destino {
    case detalle(Detalle)
    case editar(Editor)
    case alerta(AlertState<Never>)
  }
  @ObservableState
  struct State: Equatable {
    @Presents var destino: Destino.State?
  }
  enum Action {
    case detalleTocado
    case editarTocado
    case destino(PresentationAction<Destino.Action>)
  }
  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .detalleTocado:
        state.destino = .detalle(Detalle.State())
        return .none
      case .editarTocado:
        state.destino = .editar(Editor.State())
        return .none
      case .destino:
        return .none
      }
    }
    .ifLet(\.$destino, action: \.destino)
  }
}
