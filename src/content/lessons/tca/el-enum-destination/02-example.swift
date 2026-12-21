@Reducer
struct Articulo {
  @Reducer
  enum Destination {
    case autor(Autor)
    case edicion(Edicion)
    case confirmarBorrado(AlertState<Alerta>)

    @CasePathable
    enum Alerta { case borrarConfirmado }
  }

  @ObservableState
  struct State: Equatable {
    var texto = ""
    @Presents var destination: Destination.State?
  }

  enum Action {
    case autorTocado
    case editarTocado
    case borrarTocado
    case destination(PresentationAction<Destination.Action>)
  }
}
