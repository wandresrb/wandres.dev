@ObservableState
struct State: Equatable {
  @Presents var edicion: Edicion.State?
}
enum Action {
  case editarTocado
  case edicion(PresentationAction<Edicion.Action>)
}

var body: some ReducerOf<Self> {
  Reduce { state, action in
    switch action {
    case .editarTocado:
      state.edicion = Edicion.State(texto: state.titulo)
      return .none
    case .edicion:
      return .none
    }
  }
  .ifLet(\.$edicion, action: \.edicion) {
    Edicion()
  }
}
