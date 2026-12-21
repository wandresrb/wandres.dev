@Reducer
struct Detalle {
  @Reducer
  enum Destino {
    case editar(Editor)
    case confirmarBorrado(AlertState<Alerta>)

    @CasePathable
    enum Alerta: Equatable { case borrar }
  }

  @ObservableState
  struct State: Equatable {
    var articulo: Articulo
    @Presents var destino: Destino.State?
  }

  enum Action {
    case delegate(Delegate)
    case editarPulsado
    case destino(PresentationAction<Destino.Action>)

    @CasePathable
    enum Delegate: Equatable { case articuloActualizado(Articulo) }
  }
}
