var body: some ReducerOf<Self> {
  Scope(state: \.perfil, action: \.perfil) { Perfil() }
  Reduce { state, action in
    switch action {
    case .perfil(.delegate(.cerroSesion)):
      state = State()          // el padre decide, el hijo solo informa
      return .none
    default:
      return .none
    }
  }
}
