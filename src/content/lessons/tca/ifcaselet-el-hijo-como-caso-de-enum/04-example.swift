var body: some ReducerOf<Self> {
  Reduce { state, action in
    switch action {
    case let .sesionIniciada(usuario):
      state = .autenticado(Autenticado.State(usuario: usuario))
      return .none
    case .invitado, .autenticado:
      return .none
    }
  }
  .ifCaseLet(\.invitado, action: \.invitado) {
    Invitado()
  }
  .ifCaseLet(\.autenticado, action: \.autenticado) {
    Autenticado()
  }
}
