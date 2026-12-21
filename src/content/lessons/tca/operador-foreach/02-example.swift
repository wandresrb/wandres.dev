@Reducer
struct Lista {
  @ObservableState
  struct State: Equatable {
    var filas: IdentifiedArrayOf<Fila.State> = []
  }
  enum Action {
    case filas(IdentifiedActionOf<Fila>)
  }
}
