var body: some ReducerOf<Self> {
  Scope(state: \.explorar, action: \.explorar) { Explorar() }
  Scope(state: \.despensa, action: \.despensa) { Despensa() }
  Scope(state: \.perfil, action: \.perfil) { Perfil() }

  Reduce { state, action in
    switch action {
    case let .explorar(.delegate(.recetaAbierta(id))):
      state.caminoExplorar.append(.receta(Receta.State(id: id)))
      return .none

    case let .caminoExplorar(.element(id: _, action: .receta(.delegate(.autorAbierto(id))))):
      state.caminoExplorar.append(.autor(Autor.State(id: id)))
      return .none

    case let .caminoExplorar(.element(id: _, action: .autor(.delegate(.recetaAbierta(id))))):
      state.caminoExplorar.append(.receta(Receta.State(id: id)))
      return .none

    case .sesionExpiro:
      state.caminoExplorar.removeAll()
      state.caminoPerfil.removeAll()
      state.modal = .acceso(Acceso.State())
      return .none

    default:
      return .none
    }
  }
  .ifLet(\.$modal, action: \.modal)
  .forEach(\.caminoExplorar, action: \.caminoExplorar)
  .forEach(\.caminoPerfil, action: \.caminoPerfil)
}
