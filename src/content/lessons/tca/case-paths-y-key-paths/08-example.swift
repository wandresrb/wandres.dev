@Reducer
struct Flujo {
  @ObservableState
  @CasePathable
  enum State: Equatable {
    case bienvenida(Bienvenida.State)
    case formulario(Formulario.State)
  }

  enum Action {
    case bienvenida(Bienvenida.Action)
    case formulario(Formulario.Action)
  }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      return .none
    }
    .ifCaseLet(\.bienvenida, action: \.bienvenida) {
      Bienvenida()
    }
    .ifCaseLet(\.formulario, action: \.formulario) {
      Formulario()
    }
  }
}
