@Reducer
struct Contador {
  @ObservableState
  struct State: Equatable {
    var cuenta = 0
    var cargando = false
  }
  enum Action {
    case incrementarPulsado
    case sincronizarPulsado
    case datoRecibido(Int)
  }
  @Dependency(\.numeros) var numeros

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .incrementarPulsado:
        state.cuenta += 1
        return .none
      case .sincronizarPulsado:
        state.cargando = true
        return .run { send in await send(.datoRecibido(numeros.actual())) }
      case let .datoRecibido(valor):
        state.cargando = false
        state.cuenta = valor
        return .none
      }
    }
  }
}
