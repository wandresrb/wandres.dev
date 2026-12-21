@Reducer
struct Perfil {
  @ObservableState
  struct State: Equatable {
    var nombre = ""
    var noLeidos = 0
    @ObservationStateIgnored var cacheDeAvatar: Data?
  }
  enum Action { case nombreCambiado(String) }
  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case let .nombreCambiado(nuevo):
        state.nombre = nuevo
        return .none
      }
    }
  }
}
