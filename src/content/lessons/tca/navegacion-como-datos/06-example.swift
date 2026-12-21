@Reducer
struct App {
  @Reducer
  enum Ruta {
    case perfil(Perfil)
    case ajustes(Ajustes)
  }
  @ObservableState
  struct State: Equatable {
    var camino = StackState<Ruta.State>()
  }
  enum Action {
    case camino(StackActionOf<Ruta>)
  }
  var body: some ReducerOf<Self> {
    Reduce { state, action in return .none }
    .forEach(\.camino, action: \.camino)
  }
}
