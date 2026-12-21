@Reducer
struct Perfil {
  @ObservableState
  struct State: Equatable {
    var nombre = ""
    var cargando = false
    var error: String?
  }

  enum Action {
    case vistaAparecio
    case perfilRecibido(Result<String, any Error>)
    case reintentarPulsado
  }

  @Dependency(\.clienteAPI) var clienteAPI

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .vistaAparecio, .reintentarPulsado:
        state.cargando = true
        state.error = nil
        return .run { send in
          await send(.perfilRecibido(Result { try await clienteAPI.perfil() }))
        }

      case let .perfilRecibido(.success(nombre)):
        state.nombre = nombre
        state.cargando = false
        return .none

      case let .perfilRecibido(.failure(fallo)):
        state.error = fallo.localizedDescription
        state.cargando = false
        return .none
      }
    }
  }
}
