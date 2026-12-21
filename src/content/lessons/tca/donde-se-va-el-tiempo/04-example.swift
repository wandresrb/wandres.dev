var body: some ReducerOf<Self> {
  // Esto se construye en cada envio, no una sola vez.
  let formateador = DateFormatter()
  formateador.dateStyle = .medium

  Reduce { state, action in
    switch action {
    case .aparecio:
      state.fecha = formateador.string(from: state.instante)
      return .none
    }
  }
}
