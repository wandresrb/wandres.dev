@Reducer
struct AppRaiz {
  @Reducer
  enum Camino {
    case perfil(Perfil)
    case publicacion(Publicacion)
  }
  @ObservableState
  struct State: Equatable {
    var inicio = Inicio.State()
    var camino = StackState<Camino.State>()
  }
  enum Action {
    case inicio(Inicio.Action)
    case camino(StackActionOf<Camino>)
  }
  var body: some ReducerOf<Self> {
    Scope(state: \.inicio, action: \.inicio) { Inicio() }
    Reduce { state, action in
      switch action {
      case let .inicio(.delegate(.perfilAbierto(id))),
           let .camino(.element(id: _, action: .perfil(.delegate(.otroPerfil(id))))):
        state.camino.append(.perfil(Perfil.State(id: id)))
        return .none
      default:
        return .none
      }
    }
    .forEach(\.camino, action: \.camino) { Camino() }
  }
}
