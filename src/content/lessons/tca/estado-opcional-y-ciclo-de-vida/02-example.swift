@Reducer
struct Padre {
  @ObservableState
  struct State: Equatable {
    var titulo = ""
    var edicion: Edicion.State?
  }
  enum Action {
    case editarTocado
    case guardarTocado
    case edicion(Edicion.Action)
  }
}
