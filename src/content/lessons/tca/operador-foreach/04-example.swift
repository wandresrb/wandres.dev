var body: some ReducerOf<Self> {
  Reduce { state, action in
    switch action {
    case let .filas(.element(id: id, action: .delegate(.pidioBorrarse))):
      state.filas.remove(id: id)
      return .none
    case .filas:
      return .none
    }
  }
  .forEach(\.filas, action: \.filas) {
    Fila()
  }
}
