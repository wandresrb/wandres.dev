@Reducer
struct Editor {
  @ObservableState
  struct State: Equatable {
    var texto = ""
    var guardando = false
  }

  enum Action {
    case view(View)
    case _internal(Internal)
    case delegate(Delegate)

    enum View: Equatable {
      case alAparecer
      case textoEditado(String)
      case guardarPulsado
    }
    enum Internal: Equatable {
      case guardadoTerminado(Bool)
      case borradorRecuperado(String)
    }
    enum Delegate: Equatable {
      case documentoGuardado(Documento.ID)
      case edicionCancelada
    }
  }
}
