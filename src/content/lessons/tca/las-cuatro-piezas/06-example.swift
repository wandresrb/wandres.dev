@Reducer
struct Buscador {
  @ObservableState
  struct State: Equatable {
    var nombre = ""
    var cargando = false
    var resultados: [String] = []
  }

  enum Action {
    case botonRecargarPulsado
    case datosRecibidos([String])
  }

  @Dependency(\.api) var api

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .botonRecargarPulsado:
        state.cargando = true
        return .run { [nombre = state.nombre] send in
          let items = try await api.buscar(nombre)
          await send(.datosRecibidos(items))
        }
      case let .datosRecibidos(items):
        state.cargando = false
        state.resultados = items
        return .none
      }
    }
  }
}
