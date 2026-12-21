@Reducer
struct Perfil {
  @ObservableState
  struct State: Equatable {
    var nombre = ""
    var apellidos = ""
    var correo = ""
    var biografia = ""
    var notificaciones = false
    var visibilidad: Visibilidad = .privado
  }

  enum Action: Equatable {
    case nombreCambiado(String)
    case apellidosCambiados(String)
    case correoCambiado(String)
    case biografiaCambiada(String)
    case notificacionesCambiadas(Bool)
    case visibilidadCambiada(Visibilidad)
    case guardarPulsado
  }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case let .nombreCambiado(v):          state.nombre = v;          return .none
      case let .apellidosCambiados(v):      state.apellidos = v;       return .none
      case let .correoCambiado(v):          state.correo = v;          return .none
      case let .biografiaCambiada(v):       state.biografia = v;       return .none
      case let .notificacionesCambiadas(v): state.notificaciones = v;  return .none
      case let .visibilidadCambiada(v):     state.visibilidad = v;     return .none
      case .guardarPulsado:                 return .none
      }
    }
  }
}
