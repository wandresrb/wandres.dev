@ObservableState
struct State: Equatable {
  var fase: Fase = .editando
  enum Fase: Equatable {
    case editando
    case validando
    case guardando
    case fallo(String)
  }
}

enum Action {
  case guardarPulsado             // el usuario
  case guardadoTerminado(Bool)    // el sistema
}
