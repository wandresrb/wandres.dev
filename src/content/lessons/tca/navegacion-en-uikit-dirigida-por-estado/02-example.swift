@Reducer
struct Bandeja {
  @ObservableState
  struct State: Equatable {
    @Presents var destino: Destino.State?
    var mensajes: IdentifiedArrayOf<Mensaje> = []
  }
  enum Action {
    case filaSeleccionada(id: Mensaje.ID)
    case destino(PresentationAction<Destino.Action>)
  }
}
