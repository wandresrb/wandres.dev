@Reducer
struct Cuenta {
  @ObservableState
  struct State: Equatable {
    var perfil: Perfil
    @Presents var alerta: AlertState<Action.Alerta>?
  }

  enum Action {
    case borrarPulsado
    case alerta(PresentationAction<Alerta>)

    @CasePathable
    enum Alerta: Equatable {
      case confirmarBorrado
    }
  }

  @Dependency(\.cuentaClient) var cuentaClient

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .borrarPulsado:
        state.alerta = .confirmarBorrado
        return .none

      case .alerta(.presented(.confirmarBorrado)):
        return .run { _ in try await cuentaClient.borrar() }

      case .alerta:
        return .none
      }
    }
    .ifLet(\.$alerta, action: \.alerta)
  }
}
