var body: some ReducerOf<Self> {
  Scope(state: \.edicion, action: \.edicion) { Edicion() }

  Reduce { state, action in
    switch action {
    case let .edicion(.delegate(.guardado(articulo))):
      state.articulos.append(articulo)
      return .none
    default:
      return .none
    }
  }
}
