var body: some ReducerOf<Self> {
  Scope(state: \.cabecera, action: \.cabecera) { Cabecera() }
  Reduce { state, action in
    switch action {
    case let .lista(.delegate(.filaSeleccionada(id))):
      state.detalle = Detalle.State(id: id)
      return .none
    case .lista, .cabecera, .detalle:
      return .none
    }
  }
  .forEach(\.lista, action: \.lista) { Fila() }
  .ifLet(\.$detalle, action: \.detalle) { Detalle() }
}
