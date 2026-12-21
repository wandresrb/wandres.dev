@Reducer
struct Perfil {
  @ObservableState
  struct State: Equatable {
    var nombre = ""
    var cargando = false
  }

  enum Action {
    case aparecio
    case datosRecibidos(String)
  }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .aparecio:
        state.cargando = true
        return .none
      case let .datosRecibidos(nombre):
        state.nombre = nombre
        state.cargando = false
        return .none
      }
    }
  }
}
