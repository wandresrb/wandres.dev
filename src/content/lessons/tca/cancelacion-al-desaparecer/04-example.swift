@Reducer
struct Padre {
  @ObservableState
  struct State: Equatable {
    @Presents var detalle: Detalle.State?
    var filas: IdentifiedArrayOf<Fila.State> = []
  }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .cerrarDetalle:
        state.detalle = nil
        return .none
      // ...
      }
    }
    .ifLet(\.$detalle, action: \.detalle) { Detalle() }
    .forEach(\.filas, action: \.filas) { Fila() }
  }
}
