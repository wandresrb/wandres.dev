@Reducer
struct Editor {
  enum Action {
    case delegate(Delegate)
    case guardarPulsado
    case guardadoConExito(Articulo)

    @CasePathable
    enum Delegate: Equatable {
      case articuloGuardado(Articulo)      // un hecho, no una orden
    }
  }
  // ...
}
