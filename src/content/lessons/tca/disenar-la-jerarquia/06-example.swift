@Reducer
enum Camino {
  case detalle(Detalle)
  case ajustes(Ajustes)
  case perfil(Perfil)
}

@Reducer
struct AppFeature {
  @ObservableState
  struct State: Equatable {
    var raiz = Lista.State()
    var camino = StackState<Camino.State>()
  }
  enum Action {
    case raiz(Lista.Action)
    case camino(StackAction<Camino.State, Camino.Action>)
  }
  var body: some ReducerOf<Self> {
    Scope(state: \.raiz, action: \.raiz) { Lista() }
    Reduce { state, action in
      switch action {
      case let .raiz(.delegate(.filaSeleccionada(id))):
        state.camino.append(.detalle(Detalle.State(id: id)))
        return .none
      default:
        return .none
      }
    }
    .forEach(\.camino, action: \.camino) { Camino() }
  }
}
