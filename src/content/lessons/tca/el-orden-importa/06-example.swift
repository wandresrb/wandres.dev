var body: some ReducerOf<Self> {
  Reduce { state, action in
    switch action {
    case .hoja(.presented(.cerrarPulsado)):
      state.hoja = nil          // el padre anula DESPUES de que el hijo actue
      return .none
    default:
      return .none
    }
  }
  .ifLet(\.$hoja, action: \.hoja) { Hoja() }
}
