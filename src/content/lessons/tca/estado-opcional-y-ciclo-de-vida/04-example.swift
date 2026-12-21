var body: some ReducerOf<Self> {
  Reduce { state, action in
    switch action {
    case .editarTocado:
      state.edicion = Edicion.State(texto: state.titulo)
      return .none
    case .guardarTocado:
      state.titulo = state.edicion?.texto ?? state.titulo
      state.edicion = nil
      return .none
    case .edicion:
      return .none
    }
  }
  .ifLet(\.edicion, action: \.edicion) {
    Edicion()
  }
}
