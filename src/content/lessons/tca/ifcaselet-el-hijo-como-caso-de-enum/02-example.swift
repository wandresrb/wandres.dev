@Reducer
struct Sesion {
  @ObservableState
  enum State: Equatable {
    case invitado(Invitado.State)
    case autenticado(Autenticado.State)
  }
  enum Action {
    case invitado(Invitado.Action)
    case autenticado(Autenticado.Action)
    case sesionIniciada(Usuario)
  }
}
