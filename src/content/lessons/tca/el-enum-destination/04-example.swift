var body: some ReducerOf<Self> {
  Reduce { state, action in
    switch action {
    case .autorTocado:
      state.destination = .autor(Autor.State(id: state.autorID))
      return .none
    case .editarTocado:
      state.destination = .edicion(Edicion.State(texto: state.texto))
      return .none
    case .borrarTocado:
      state.destination = .confirmarBorrado(
        AlertState {
          TextState("Seguro que quieres borrarlo")
        } actions: {
          ButtonState(role: .destructive, action: .borrarConfirmado) {
            TextState("Borrar")
          }
        }
      )
      return .none
    case .destination(.presented(.confirmarBorrado(.borrarConfirmado))):
      state.texto = ""
      return .none
    case .destination:
      return .none
    }
  }
  .ifLet(\.$destination, action: \.destination)
}
